import os
import asyncio
from langfuse.openai import AsyncOpenAI
from api.utils.logging import logger

class TranscriptionService:
    @staticmethod
    async def transcribe_audio(file_path: str) -> str:
        """
        Converts media to standard audio using ffmpeg if necessary,
        and transcribes it utilizing the Whisper API.
        """
        if not os.path.exists(file_path):
            return ""

        audio_file_path = f"{file_path}.mp3"
        try:
            # 1. Convert video/audio to standard mp3 to optimize payload size for Whisper
            process = await asyncio.create_subprocess_exec(
                "ffmpeg", "-i", file_path, "-vn", "-ar", "44100", "-ac", "2", "-b:a", "192k", audio_file_path, "-y",
                stdout=asyncio.subprocess.PIPE,
                stderr=asyncio.subprocess.PIPE
            )
            _, stderr = await process.communicate()
            
            if process.returncode != 0:
                logger.error(f"FFMPEG failed to convert {file_path}. Stderr: {stderr.decode()}")
                return ""

            # 2. Use existing AsyncOpenAI client directly on the extracted audio
            client = AsyncOpenAI()
            with open(audio_file_path, "rb") as audio_file:
                transcription = await client.audio.transcriptions.create(
                    model="whisper-1", 
                    file=audio_file
                )
            
            return transcription.text if transcription and hasattr(transcription, "text") else ""
            
        except Exception as e:
            logger.error(f"Error transcribing media at {file_path}: {e}")
            return ""
        finally:
            # Cleanup downloaded temporary resources
            for path in [file_path, audio_file_path]:
                try:
                    if os.path.exists(path):
                        os.remove(path)
                except Exception as cleanup_err:
                    logger.warning(f"Failed to cleanup temp file {path}: {cleanup_err}")
