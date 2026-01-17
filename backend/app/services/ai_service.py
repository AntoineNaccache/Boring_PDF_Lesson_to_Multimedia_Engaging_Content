"""
AI service for content generation and processing using OpenAI
"""
import json
import logging
from typing import Dict, List, Optional, Any
from openai import OpenAI

from app.core.config import settings
from app.models.schemas import StepData, ComicPageData

logger = logging.getLogger(__name__)


class AIService:
    """Service for AI-powered content generation"""

    def __init__(self):
        self.client = OpenAI(api_key=settings.OPENAI_API_KEY)
        self.model = settings.OPENAI_MODEL
        self.image_model = settings.OPENAI_IMAGE_MODEL

    async def generate_steps_content(self, text: str, title: str = "") -> List[StepData]:
        """
        Generate structured step-by-step content from PDF text

        Args:
            text: Extracted PDF text
            title: Optional title for the content

        Returns:
            List of StepData objects
        """
        try:
            prompt = f"""
            Analyze the following tutorial content and break it down into clear, numbered steps.
            Each step should have:
            - A concise title
            - A brief description
            - Detailed instructions

            Content to analyze:
            {text[:4000]}  # Limit text length for API

            Return the response as a JSON array of objects with keys: number, title, description, details
            """

            response = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": "You are a helpful assistant that converts tutorial content into structured, step-by-step guides. Always respond with valid JSON."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.3,
                max_tokens=2000
            )

            content = response.choices[0].message.content
            steps_data = json.loads(content)

            # Convert to StepData objects
            steps = []
            for item in steps_data:
                steps.append(StepData(
                    number=item.get('number', len(steps) + 1),
                    title=item.get('title', f'Step {len(steps) + 1}'),
                    description=item.get('description', ''),
                    details=item.get('details', '')
                ))

            logger.info(f"Generated {len(steps)} steps from content")
            return steps

        except Exception as e:
            logger.error(f"Error generating steps content: {str(e)}")
            # Return basic fallback steps
            return [
                StepData(
                    number=1,
                    title="Introduction",
                    description="Getting started with the tutorial",
                    details="Review the content and understand the main objectives."
                )
            ]

    async def generate_comic_pages(self, text: str, title: str = "") -> List[ComicPageData]:
        """
        Generate comic-style page descriptions from PDF text with enhanced visual storytelling

        Args:
            text: Extracted PDF text
            title: Optional title for the content

        Returns:
            List of ComicPageData objects with generated images
        """
        try:
            prompt = f"""
I have uploaded a PDF lesson. Please create a comic book image concept based on this content.

**IMAGE SPECIFICATIONS:**

TARGET: Students aged 18-23
FORMAT: Full page layout with 4-6 panels
STYLE: Modern comic book aesthetic (vibrant colors, dynamic angles, bold lines)

**CONTENT EXTRACTION:**
1. Identify the MOST visual/dramatic concept from the PDF
2. Create a metaphorical or literal scene that illustrates it
3. Include minimal text (speech bubbles, captions, or labels)

**FOR EACH PANEL, PROVIDE:**

1. SCENE DESCRIPTION (2-3 sentences)
   - What's happening in the image
   - The "moment" being captured

2. DETAILED IMAGE PROMPT (for AI image generation)
   Include:
   - Art style specifications (bold ink lines, vibrant colors, dynamic angles)
   - Character descriptions (if any)
   - Setting/background details
   - Color palette
   - Composition/camera angle
   - Mood/atmosphere
   - Text elements (speech bubbles, labels, sound effects)

3. EDUCATIONAL OVERLAY
   - What concept this image teaches
   - Key term labels/annotations to add
   - Optional: Small text box with core definition

**Content:** {text[:3000]}

Return as JSON array with keys: id, title, query
Each "query" should be a complete, detailed DALL-E prompt ready for image generation.

Example format:
"Comic book style illustration, bold ink lines, vibrant colors, 4K resolution. A hero mathematician stands before a glowing complex plane with swirling polynomial curves. Dynamic low-angle shot. Educational labels show 'Root 1' and 'Root 2'. Color palette: midnight blue, emerald green, gold. Mood: triumphant discovery. Professional comic art quality."

Generate the comic concept now.
            """

            response = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": "You are a creative visual storyteller who transforms educational content into dramatic comic book panels. Create detailed image prompts that are both visually stunning and educationally valuable."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.8,
                max_tokens=2500
            )

            content = response.choices[0].message.content

            # Try to parse JSON, handle potential markdown code blocks
            if "```json" in content:
                content = content.split("```json")[1].split("```")[0].strip()
            elif "```" in content:
                content = content.split("```")[1].split("```")[0].strip()

            pages_data = json.loads(content)

            # Convert to ComicPageData objects and generate images
            pages = []
            for item in pages_data[:6]:  # Limit to 6 pages max
                page = ComicPageData(
                    id=item.get('id', len(pages) + 1),
                    title=item.get('title', f'Page {len(pages) + 1}'),
                    query=item.get('query', ''),
                    image_path=None
                )

                # Generate image for this page
                if page.query:
                    try:
                        image_url = await self.generate_comic_image(page.query)
                        page.image_path = image_url
                        logger.info(f"Generated image for page {page.id}: {page.title}")
                    except Exception as img_error:
                        logger.warning(f"Failed to generate image for page {page.id}: {str(img_error)}")

                pages.append(page)

            logger.info(f"Generated {len(pages)} comic pages with images")
            return pages

        except Exception as e:
            logger.error(f"Error generating comic pages: {str(e)}")
            # Return basic fallback pages
            return [
                ComicPageData(
                    id=1,
                    title="The Beginning",
                    query="comic book style illustration, bold ink lines, vibrant colors. Educational concept visualization with dramatic lighting",
                    image_path=None
                )
            ]

    async def generate_video_script(self, text: str, title: str = "") -> Dict[str, Any]:
        """
        Generate video script and narration content

        Args:
            text: Extracted PDF text
            title: Optional title for the content

        Returns:
            Dictionary containing video script data
        """
        try:
            prompt = f"""
I have uploaded a PDF lesson. Please create an engaging 2-minute video script
for students aged 18-23 based on this content.

**SCRIPT STRUCTURE:**

1. HOOK (0:00-0:15)
   - Start with a surprising fact, question, or "wait, what?" moment
   - Make them curious immediately
   - No textbook introductions

2. CORE CONCEPT (0:15-1:15)
   - Explain THE most important idea from the PDF
   - Use simple language, analogies, or relatable examples
   - One key concept only—go deep, not wide

3. WHY IT MATTERS (1:15-1:40)
   - Answer "So what?" or "Why should I care?"
   - Connect to real world, their lives, or bigger implications
   - Make it relevant

4. CLOSER (1:40-2:00)
   - Memorable takeaway or "mind-blown" moment
   - Call back to the hook if possible
   - End on a high note

**STYLE REQUIREMENTS:**
✓ Conversational tone (like talking to a smart friend)
✓ ~280-300 words total (2-minute speaking pace)
✓ Short sentences, active voice
✓ No jargon without explanation
✓ Include [Visual cue: ...] suggestions for animations/graphics
✓ Add pauses and emphasis markers in bold

**CONTENT RULES:**
- Extract the SINGLE most fascinating concept from the PDF
- Skip formalities, jump straight to interesting stuff
- If there are multiple topics, pick the coolest one
- If there's math/technical content, use one clear example
- Assume zero prior knowledge but high intelligence

**Content:** {text[:4000]}

Return as JSON with keys: title, opening, steps (array), visuals (array), closing
            """

            response = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": "You are an engaging video script writer who creates captivating educational content for young adults. Always start with a hook and make complex ideas accessible and exciting."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.7,
                max_tokens=2000
            )

            content = response.choices[0].message.content
            script_data = json.loads(content)

            logger.info("Generated video script")
            return script_data

        except Exception as e:
            logger.error(f"Error generating video script: {str(e)}")
            return {
                "title": title or "Tutorial Video",
                "opening": "Welcome to this tutorial!",
                "steps": ["Follow along with the content"],
                "visuals": ["Show tutorial content"],
                "closing": "Thanks for watching!"
            }

    async def generate_image(self, prompt: str) -> Optional[str]:
        """
        Generate an image using DALL-E

        Args:
            prompt: Image generation prompt

        Returns:
            URL to generated image or None if failed
        """
        try:
            response = self.client.images.generate(
                model=self.image_model,
                prompt=f"Comic book style illustration: {prompt}",
                size="1024x1024",
                quality="standard",
                n=1,
            )

            image_url = response.data[0].url
            logger.info(f"Generated image with prompt: {prompt[:50]}...")
            return image_url

        except Exception as e:
            logger.error(f"Error generating image: {str(e)}")
            return None

    async def generate_comic_image(self, prompt: str) -> Optional[str]:
        """
        Generate a comic book style image using DALL-E with optimized settings

        Args:
            prompt: Detailed image generation prompt (should already include style specifications)

        Returns:
            URL to generated image or None if failed
        """
        try:
            # The prompt should already be detailed, so we don't add much
            # Just ensure it's optimized for comic style if not already specified
            if "comic" not in prompt.lower():
                enhanced_prompt = f"Comic book style, bold ink lines, vibrant colors: {prompt}"
            else:
                enhanced_prompt = prompt

            response = self.client.images.generate(
                model=self.image_model,
                prompt=enhanced_prompt,
                size="1024x1792",  # Portrait orientation for comic pages
                quality="hd",  # Higher quality for comic artwork
                n=1,
            )

            image_url = response.data[0].url
            logger.info(f"Generated comic image: {prompt[:50]}...")
            return image_url

        except Exception as e:
            logger.error(f"Error generating comic image: {str(e)}")
            return None

    async def chat_with_content(self, user_message: str, context: str) -> str:
        """
        Generate chatbot response based on tutorial content

        Args:
            user_message: User's question
            context: Relevant tutorial content

        Returns:
            AI-generated response
        """
        try:
            prompt = f"""
            You are a helpful AI assistant for a tutorial. Answer the user's question based on the provided content.

            Tutorial Content:
            {context[:2000]}

            User Question: {user_message}

            Provide a clear, helpful answer. If the question cannot be answered from the content, say so politely.
            """

            response = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": "You are a knowledgeable teaching assistant helping users understand tutorial content."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.3,
                max_tokens=500
            )

            answer = response.choices[0].message.content
            logger.info(f"Generated chat response for question: {user_message[:50]}...")
            return answer

        except Exception as e:
            logger.error(f"Error generating chat response: {str(e)}")
            return "I'm sorry, I couldn't process your question right now. Please try again."
