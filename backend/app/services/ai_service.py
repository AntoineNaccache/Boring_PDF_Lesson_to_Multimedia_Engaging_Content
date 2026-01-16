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
        Generate comic-style page descriptions from PDF text

        Args:
            text: Extracted PDF text
            title: Optional title for the content

        Returns:
            List of ComicPageData objects
        """
        try:
            prompt = f"""
            Break down the following tutorial content into 4 comic book style pages.
            Each page should represent a key stage of the tutorial.

            Content: {text[:3000]}

            For each page, provide:
            - A dramatic title
            - A detailed description for AI image generation

            Return as JSON array with keys: id, title, query
            """

            response = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": "You are a creative assistant that designs comic book pages. Focus on visual storytelling and dramatic scenes."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.7,
                max_tokens=1500
            )

            content = response.choices[0].message.content
            pages_data = json.loads(content)

            # Convert to ComicPageData objects
            pages = []
            for item in pages_data:
                pages.append(ComicPageData(
                    id=item.get('id', len(pages) + 1),
                    title=item.get('title', f'Page {len(pages) + 1}'),
                    query=item.get('query', ''),
                    image_path=None
                ))

            logger.info(f"Generated {len(pages)} comic pages")
            return pages

        except Exception as e:
            logger.error(f"Error generating comic pages: {str(e)}")
            # Return basic fallback pages
            return [
                ComicPageData(
                    id=1,
                    title="The Beginning",
                    query="comic book style illustration of starting a tutorial",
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
            Create a video script for the following tutorial content.
            Include:
            - Opening narration
            - Step-by-step voiceover script
            - Key visual descriptions
            - Closing remarks

            Content: {text[:4000]}

            Return as JSON with keys: title, opening, steps (array), visuals (array), closing
            """

            response = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": "You are a video script writer specializing in educational content."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.4,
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
