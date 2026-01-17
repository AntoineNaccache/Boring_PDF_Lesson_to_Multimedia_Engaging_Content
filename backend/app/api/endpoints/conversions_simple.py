"""
Simplified conversion processing endpoints using file-based storage
No database required
"""
import json
import logging
from typing import List, Dict, Any
from fastapi import APIRouter, HTTPException, BackgroundTasks, Query
from pydantic import BaseModel

from app.services.storage_service import storage, ConversionStatus, OutputFormat
from app.services.pdf_processor import PDFProcessor
from app.services.ai_service import AIService
from app.services.audiobook_service import AudiobookService

router = APIRouter()
logger = logging.getLogger(__name__)

# Initialize services
pdf_processor = PDFProcessor()
ai_service = AIService()
audiobook_service = AudiobookService()


class ChatMessage(BaseModel):
    """Chat message request"""
    message: str


@router.post("/jobs/{job_id}/process")
async def start_conversion(
    job_id: str,
    background_tasks: BackgroundTasks
):
    """Start processing a conversion job"""
    job = storage.get_job(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    if job["status"] != ConversionStatus.PENDING.value:
        raise HTTPException(
            status_code=400,
            detail=f"Job is already {job['status']}"
        )

    # Update job status
    storage.update_job_status(job_id, ConversionStatus.PROCESSING)

    # Add background task
    background_tasks.add_task(process_conversion_job, job_id)

    return {"message": "Conversion started", "job_id": job_id}


async def process_conversion_job(job_id: str):
    """Background task to process a conversion job"""
    try:
        # Get job from storage
        job = storage.get_job(job_id)
        if not job:
            logger.error(f"Job {job_id} not found")
            return

        logger.info(f"Processing job {job_id} with format {job['output_format']}")

        # Extract text from PDF
        text, metadata = pdf_processor.extract_text(job["upload_path"])

        # Prepare result data
        title = metadata.get("title", f"Converted {job['output_format']}")
        description = f"Converted from {job['original_filename']}"

        result_data = {
            "content_type": job["output_format"],
            "title": title,
            "description": description
        }

        # Generate content based on format
        if job["output_format"] == OutputFormat.STEPS.value:
            # Generate step-by-step content
            steps = await ai_service.generate_steps_content(text, title)
            result_data["steps_data"] = [step.dict() for step in steps]

        elif job["output_format"] == OutputFormat.COMIC.value:
            # Generate comic pages with images
            pages = await ai_service.generate_comic_pages(text, title)
            result_data["comic_images"] = [page.dict() for page in pages]

        elif job["output_format"] == OutputFormat.VIDEO.value:
            # Generate video script
            script = await ai_service.generate_video_script(text, title)
            result_data["content_data"] = script

        elif job["output_format"] == OutputFormat.AUDIOBOOK.value:
            # Generate audiobook with ElevenLabs TTS
            script, audio_path = await audiobook_service.create_audiobook(
                text=text,
                job_id=job_id,
                title=title
            )
            result_data["audio_script"] = script
            result_data["audio_path"] = audio_path

        # Save result
        storage.save_result(job_id, **result_data)

        # Update job status
        storage.update_job_status(job_id, ConversionStatus.COMPLETED)
        logger.info(f"Completed job {job_id}")

    except Exception as e:
        logger.error(f"Error processing job {job_id}: {str(e)}")
        # Update job with error
        storage.update_job_status(
            job_id,
            ConversionStatus.FAILED,
            error_message=str(e)
        )


@router.get("/jobs/{job_id}/result")
async def get_conversion_result(job_id: str) -> Dict[str, Any]:
    """Get the result of a conversion job"""
    job = storage.get_job(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    if job["status"] == ConversionStatus.PENDING.value:
        raise HTTPException(status_code=202, detail="Conversion not started yet")

    if job["status"] == ConversionStatus.PROCESSING.value:
        raise HTTPException(status_code=202, detail="Conversion is in progress")

    if job["status"] == ConversionStatus.FAILED.value:
        raise HTTPException(
            status_code=500,
            detail=f"Conversion failed: {job.get('error_message', 'Unknown error')}"
        )

    # Get the result
    result = storage.get_result(job_id)
    if not result:
        raise HTTPException(status_code=404, detail="Result not found")

    return result


@router.get("/jobs/{job_id}/status")
async def get_job_status(job_id: str) -> Dict[str, Any]:
    """Get the status of a conversion job"""
    job = storage.get_job(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    return {
        "job_id": job_id,
        "status": job["status"],
        "output_format": job["output_format"],
        "created_at": job["created_at"],
        "processing_started_at": job.get("processing_started_at"),
        "processing_completed_at": job.get("processing_completed_at"),
        "error_message": job.get("error_message")
    }


@router.post("/jobs/{job_id}/chat")
async def chat_with_content(job_id: str, chat_message: ChatMessage) -> Dict[str, Any]:
    """Chat with AI about the converted content"""
    job = storage.get_job(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    # Extract text from the original PDF for context
    try:
        text, _ = pdf_processor.extract_text(job["upload_path"])
        context = text[:2000]  # Limit context length
    except Exception:
        context = "Content not available"

    # Generate AI response
    ai_response = await ai_service.chat_with_content(
        chat_message.message,
        context
    )

    return {
        "message": {
            "role": "bot",
            "content": ai_response
        },
        "job_id": job_id
    }


@router.get("/jobs")
async def list_jobs(
    skip: int = Query(0, ge=0),
    limit: int = Query(10, ge=1, le=100)
) -> List[Dict[str, Any]]:
    """List conversion jobs"""
    jobs = storage.list_jobs(limit=limit, skip=skip)
    return jobs


@router.delete("/jobs/{job_id}")
async def delete_job(job_id: str) -> Dict[str, str]:
    """Delete a conversion job"""
    success = storage.delete_job(job_id)
    if not success:
        raise HTTPException(status_code=404, detail="Job not found")

    return {"message": "Job deleted successfully"}
