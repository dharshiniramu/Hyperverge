import asyncio
from pydantic import BaseModel
from fastapi import HTTPException
from api.constants.prompts import ASSESSMENT_SYSTEM_PROMPT, ASSESSMENT_USER_PROMPT
from api.services.notion_service import NotionService
from api.services.preprocessing_service import PreprocessingService
from api.services.media_service import MediaService
from api.services.transcription_service import TranscriptionService
from api.services.chunking_service import ChunkingService
from api.llm import run_llm_with_openai
from api.utils.logging import logger

# Output struct for Structured Output constraint
class MCQ(BaseModel):
    question: str
    options: list[str]
    answer: str

class ShortAnswer(BaseModel):
    question: str
    answer: str

class AssessmentResponse(BaseModel):
    mcqs: list[MCQ]
    short_answers: list[ShortAnswer]

class AssessmentPipeline:
    def __init__(self, notion_token: str = None):
        self.notion_service = NotionService(access_token=notion_token)

    async def extract_context(self, page_id: str) -> str:
        """
        Extracts textual and transcribed media content straight from a Notion page.
        """
        logger.info(f"Extracting context for Notion page_id: {page_id}")
        
        # 1. Fetch blocks from notion
        blocks = await self.notion_service.get_page_blocks(page_id)
        if not blocks:
            raise HTTPException(status_code=400, detail="Page content is empty or not found.")
            
        # 2. Extract and format explicit plain text natively inside blocks
        raw_text = PreprocessingService.extract_text_from_blocks(blocks)
        
        # 3. Extract media URLs structurally
        media_urls = MediaService.extract_media_urls(blocks)
        
        # 4 & 5. Fetch and transcribe all visual/audio content dynamically
        transcribed_texts = []
        if media_urls:
            logger.info(f"Identified {len(media_urls)} media items. Downloading & transcribing.")
            
            # Download concurrently
            download_tasks = [MediaService.download_media(url) for url in media_urls]
            local_paths = await asyncio.gather(*download_tasks, return_exceptions=True)
            
            # Transcribe effectively mapped locations exclusively
            transcription_tasks = []
            for path in local_paths:
                if isinstance(path, str) and path:
                    transcription_tasks.append(TranscriptionService.transcribe_audio(path))
            
            if transcription_tasks:
                results = await asyncio.gather(*transcription_tasks, return_exceptions=True)
                transcribed_texts = [res for res in results if isinstance(res, str) and res]
        
        # 6. Merge standard context mapped to transcription layout
        combined_text = raw_text + "\n\n" + "\n\n".join(transcribed_texts)
        cleaned_text = PreprocessingService.clean_text(combined_text)
        
        if not cleaned_text:
            raise HTTPException(status_code=400, detail="No useful text or transcription extracted from the provided page.")
            
        # 7. Apply Chunking safeguards strictly (Ensure LLM payload buffer)
        chunks = ChunkingService.chunk_text(cleaned_text, max_chars=1200)
        final_context = "\n".join(chunks)
        
        return final_context

    async def run(self, page_id: str) -> dict:
        """
        Orchestrates fetching Notion content, processing media natively and dynamically,
        and firing Direct Context Injection into LLM for assessment content extraction.
        """
        logger.info(f"Initiating AssessmentPipeline for Notion page_id: {page_id}")
        
        final_context = await self.extract_context(page_id)

        # 8. Trigger DCI (Direct Context Injection) utilizing unified standard LLM wrapper
        logger.info("Content prepared. Interfacing precisely with integrated AsyncOpenAI reasoning mapping.")
        try:
            # We assign standard gpt-4o or rely on the configured fast-reasoning schema pipeline.
            model_flag = "gpt-4o" 
            
            messages = [
                {"role": "system", "content": ASSESSMENT_SYSTEM_PROMPT},
                {"role": "user", "content": ASSESSMENT_USER_PROMPT.format(context=final_context)}
            ]

            # run_llm_with_openai returns the strictly parsed pydantic object when mode="chat_completions" or handled automatically natively.
            structured_data: AssessmentResponse = await run_llm_with_openai(
                model=model_flag,
                messages=messages,
                response_model=AssessmentResponse,
                max_output_tokens=4000,
                api_mode="chat_completions"  # Standard instruction following parsing model format natively
            )
            
            return structured_data.model_dump()
            
        except Exception as e:
            logger.error(f"LLM Generation failed for assessment building: {e}")
            raise HTTPException(status_code=500, detail=f"AI generation strictly failed to render structured mapping: {str(e)}")
