"""
Conversion processing and results endpoints
"""
import json
from typing import List, Optional
from fastapi import APIRouter, HTTPException, Depends, BackgroundTasks
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.conversion import ConversionJob, ConversionResult, ConversionStatus
from app.models.schemas import (
    ConversionJobResponse,
    ConversionResultResponse,
    ChatResponse,
    StepData,
    ComicPageData
)
from app.services.pdf_processor import PDFProcessor
from app.services.ai_service import AIService
from app.services.audiobook_service import AudiobookService

router = APIRouter()

# Initialize services
pdf_processor = PDFProcessor()
ai_service = AIService()
audiobook_service = AudiobookService()


@router.post("/jobs/{job_id}/process")
async def start_conversion(
    job_id: int,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db)
):
    """
    Start processing a conversion job
    """
    job = db.query(ConversionJob).filter(ConversionJob.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    if job.status != ConversionStatus.PENDING:
        raise HTTPException(status_code=400, detail=f"Job is already {job.status.value}")

    # Update job status
    job.status = ConversionStatus.PROCESSING
    job.processing_started_at = db.func.now()
    db.commit()

    # Add background task
    background_tasks.add_task(process_conversion_job, job_id, db)

    return {"message": "Conversion started", "job_id": job_id}


async def process_conversion_job(job_id: int, db: Session):
    """
    Background task to process a conversion job
    """
    try:
        # Get job from database
        job = db.query(ConversionJob).filter(ConversionJob.id == job_id).first()
        if not job:
            return

        # Extract text from PDF
        text, metadata = pdf_processor.extract_text(job.upload_path)

        # Create result based on output format
        result = ConversionResult(
            job_id=job.id,
            content_type=job.output_format.value,
            title=metadata.get("title", f"Converted {job.output_format.value}"),
            description=f"Converted from {job.original_filename}"
        )

        if job.output_format.value == "steps":
            # Generate step-by-step content
            steps = await ai_service.generate_steps_content(text, metadata.get("title", ""))
            result.steps_data = json.dumps([step.dict() for step in steps])

        elif job.output_format.value == "comic":
            # Generate comic pages with images
            pages = await ai_service.generate_comic_pages(text, metadata.get("title", ""))
            result.comic_images = json.dumps([page.dict() for page in pages])

        elif job.output_format.value == "video":
            # Generate video script
            script = await ai_service.generate_video_script(text, metadata.get("title", ""))
            result.content_data = json.dumps(script)

        elif job.output_format.value == "audiobook":
            # Generate audiobook with ElevenLabs TTS
            script, audio_path = await audiobook_service.create_audiobook(
                text=text,
                job_id=job.id,
                title=metadata.get("title", "")
            )
            result.audio_script = script
            result.audio_path = audio_path
            result.content_data = json.dumps({
                "script": script,
                "audio_url": audio_path,
                "title": metadata.get("title", "Audiobook")
            })

        # Save result
        db.add(result)
        db.commit()

        # Update job status
        job.status = ConversionStatus.COMPLETED
        job.processing_completed_at = db.func.now()
        db.commit()

    except Exception as e:
        # Update job with error
        job.status = ConversionStatus.FAILED
        job.error_message = str(e)
        job.processing_completed_at = db.func.now()
        db.commit()


@router.get("/jobs/{job_id}/result", response_model=ConversionResultResponse)
async def get_conversion_result(job_id: int, db: Session = Depends(get_db)):
    """
    Get the result of a conversion job
    """
    job = db.query(ConversionJob).filter(ConversionJob.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    if job.status == ConversionStatus.PENDING:
        raise HTTPException(status_code=202, detail="Conversion is still processing")

    if job.status == ConversionStatus.PROCESSING:
        raise HTTPException(status_code=202, detail="Conversion is in progress")

    if job.status == ConversionStatus.FAILED:
        raise HTTPException(status_code=500, detail=f"Conversion failed: {job.error_message}")

    # Get the result
    result = db.query(ConversionResult).filter(ConversionResult.job_id == job_id).first()
    if not result:
        raise HTTPException(status_code=404, detail="Result not found")

    # Parse structured data based on content type
    response_data = {
        "id": result.id,
        "job_id": result.job_id,
        "content_type": result.content_type,
        "title": result.title,
        "description": result.description,
        "content_data": result.content_data,
        "video_path": result.video_path,
        "comic_images": result.comic_images,
        "steps_data": result.steps_data,
        "created_at": result.created_at
    }

    # Convert JSON strings back to objects for API response
    if result.steps_data:
        try:
            steps_json = json.loads(result.steps_data)
            response_data["steps_data"] = [StepData(**step) for step in steps_json]
        except:
            response_data["steps_data"] = None

    if result.comic_images:
        try:
            comics_json = json.loads(result.comic_images)
            response_data["comic_images"] = [ComicPageData(**comic) for comic in comics_json]
        except:
            response_data["comic_images"] = None

    return response_data


@router.post("/jobs/{job_id}/chat", response_model=ChatResponse)
async def chat_with_content(
    job_id: int,
    message: str,
    db: Session = Depends(get_db)
):
    """
    Chat with AI about the converted content
    """
    job = db.query(ConversionJob).filter(ConversionJob.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    # Extract text from the original PDF for context
    try:
        text, _ = pdf_processor.extract_text(job.upload_path)
        context = text[:2000]  # Limit context length
    except Exception:
        context = "Content not available"

    # Generate AI response
    ai_response = await ai_service.chat_with_content(message, context)

    return ChatResponse(
        message={
            "role": "bot",
            "content": ai_response
        },
        job_id=job_id
    )


@router.get("/jobs", response_model=List[ConversionJobResponse])
async def list_jobs(
    skip: int = 0,
    limit: int = 10,
    db: Session = Depends(get_db)
):
    """
    List conversion jobs
    """
    jobs = db.query(ConversionJob)\
        .order_by(ConversionJob.created_at.desc())\
        .offset(skip)\
        .limit(limit)\
        .all()

    return jobs
