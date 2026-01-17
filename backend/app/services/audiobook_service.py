"""
Audiobook generation service using ElevenLabs TTS
"""
import logging
import os
from pathlib import Path
from typing import Optional
from elevenlabs import VoiceSettings
from elevenlabs.client import ElevenLabs

from app.core.config import settings

logger = logging.getLogger(__name__)


class AudiobookService:
    """Service for generating audiobooks using ElevenLabs TTS"""

    def __init__(self):
        self.client = ElevenLabs(api_key=settings.ELEVENLABS_API_KEY)
        self.voice_id = settings.ELEVENLABS_VOICE_ID
        self.output_dir = Path(settings.RESULTS_DIR) / "audiobooks"
        self.output_dir.mkdir(parents=True, exist_ok=True)

    async def generate_audiobook_script(self, text: str, title: str = "") -> str:
        """
        Generate an engaging audiobook script from PDF text

        Args:
            text: Extracted PDF text
            title: Optional title for the content

        Returns:
            Formatted audiobook script with natural pauses and emphasis
        """
        # Import here to avoid circular dependency
        from app.services.ai_service import AIService
        ai_service = AIService()

        try:
            from openai import OpenAI
            client = OpenAI(api_key=settings.OPENAI_API_KEY)

            prompt = f"""
I have uploaded a PDF lesson. Please create an audiobook-style narration script
optimized for text-to-speech models.

**AUDIO SPECIFICATIONS:**

TARGET AUDIENCE: Students aged 18-23
DURATION: 10 minutes
NARRATION STYLE: Engaging storyteller (not dry lecture)

**SCRIPT REQUIREMENTS:**

1. OPENING (First 30 seconds)
   - Hook the listener with intrigue, question, or story
   - Set the scene/context
   - No visual references (audio-only)

2. MAIN CONTENT (Middle 70%)
   - Convert concepts into narrative flow
   - Use vivid descriptions and analogies
   - Build progressively (can't flip back pages)
   - Include verbal signposts ("First...", "Here's why...", "But wait...")

3. CLOSING (Final 30 seconds)
   - Satisfying conclusion
   - Key takeaway restated
   - Leave them thinking

**TTS OPTIMIZATION:**
✓ Write exactly as it should be spoken
✓ Mark pauses: [pause], [long pause], [brief pause]
✓ Mark emphasis: *emphasized words in italics*
✓ Spell out numbers/symbols phonetically when needed
✓ Break complex ideas into short sentences
✓ Use conversational rhythm (contractions, natural speech)
✓ Avoid parentheses, footnotes, or visual references

**TONE:**
- Conversational but intelligent
- Like a knowledgeable friend telling a fascinating story
- Warm, engaging, not condescending
- Natural pacing with strategic pauses

**Content to convert:**
{text[:5000]}

Generate the narration script now. Return only the script text, ready to be spoken.
            """

            response = client.chat.completions.create(
                model=settings.OPENAI_MODEL,
                messages=[
                    {"role": "system", "content": "You are an expert audiobook narrator and educational content writer. Create engaging, natural-sounding scripts for text-to-speech."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.7,
                max_tokens=3000
            )

            script = response.choices[0].message.content
            logger.info(f"Generated audiobook script with {len(script)} characters")
            return script

        except Exception as e:
            logger.error(f"Error generating audiobook script: {str(e)}")
            # Return simplified version of original text
            return f"Welcome to this audiobook presentation.\n\n{text[:2000]}"

    async def generate_audio_file(
        self,
        script: str,
        job_id: int,
        voice_id: Optional[str] = None
    ) -> str:
        """
        Generate audio file from script using ElevenLabs TTS

        Args:
            script: The audiobook script to convert to speech
            job_id: Conversion job ID for naming the file
            voice_id: Optional specific voice ID (uses default if not provided)

        Returns:
            Path to the generated audio file
        """
        try:
            # Clean the script - remove pause markers for TTS
            clean_script = script.replace("[pause]", ". ")
            clean_script = clean_script.replace("[brief pause]", ", ")
            clean_script = clean_script.replace("[long pause]", "... ")

            # Use provided voice or default
            selected_voice_id = voice_id or self.voice_id

            # Generate speech
            logger.info(f"Generating audio with ElevenLabs for job {job_id}")

            audio = self.client.text_to_speech.convert(
                voice_id=selected_voice_id,
                output_format="mp3_44100_128",
                text=clean_script,
                model_id="eleven_multilingual_v2",
                voice_settings=VoiceSettings(
                    stability=0.5,
                    similarity_boost=0.75,
                    style=0.4,
                    use_speaker_boost=True
                )
            )

            # Save audio file
            output_path = self.output_dir / f"audiobook_job_{job_id}.mp3"

            # Write audio data to file
            with open(output_path, "wb") as f:
                for chunk in audio:
                    f.write(chunk)

            logger.info(f"Audio file saved to {output_path}")
            return str(output_path)

        except Exception as e:
            logger.error(f"Error generating audio file: {str(e)}")
            raise ValueError(f"Failed to generate audio: {str(e)}")

    async def create_audiobook(
        self,
        text: str,
        job_id: int,
        title: str = "",
        voice_id: Optional[str] = None
    ) -> tuple[str, str]:
        """
        Complete audiobook creation pipeline

        Args:
            text: Source PDF text
            job_id: Conversion job ID
            title: Optional title
            voice_id: Optional voice ID for TTS

        Returns:
            Tuple of (script_text, audio_file_path)
        """
        # Generate script
        script = await self.generate_audiobook_script(text, title)

        # Generate audio
        audio_path = await self.generate_audio_file(script, job_id, voice_id)

        return script, audio_path

    def get_available_voices(self) -> list[dict]:
        """
        Get list of available ElevenLabs voices

        Returns:
            List of voice dictionaries with id, name, and description
        """
        try:
            voices = self.client.voices.get_all()
            return [
                {
                    "id": voice.voice_id,
                    "name": voice.name,
                    "description": getattr(voice, 'description', ''),
                    "category": getattr(voice, 'category', 'general')
                }
                for voice in voices.voices
            ]
        except Exception as e:
            logger.error(f"Error fetching voices: {str(e)}")
            return []
