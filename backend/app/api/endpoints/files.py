"""
File upload and management endpoints
"""
import os
import shutil
import uuid
from pathlib import Path
from typing import List
import aiofiles
from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.models.conversion import ConversionJob, ConversionStatus, OutputFormat
from app.models.schemas import FileUploadResponse, ConversionJobCreate
from app.services.pdf_processor import PDFProcessor

router = APIRouter()

# Initialize services
pdf_processor = PDFProcessor()


@router.post("/upload", response_model=FileUploadResponse)
async def upload_file(
    file: UploadFile = File(...),
    output_format: str = "video",
    db: Session = Depends(get_db)
):
    """
    Upload a PDF file and create a conversion job
    """
    # Validate file type
    if not file.filename.lower().endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are allowed")

    # Validate output format
    try:
        format_enum = OutputFormat(output_format.lower())
    except ValueError:
        raise HTTPException(status_code=400, detail=f"Invalid output format: {output_format}")

    # Validate file size
    file_content = await file.read()
    if len(file_content) > settings.MAX_UPLOAD_SIZE:
        raise HTTPException(
            status_code=413,
            detail=f"File too large. Maximum size is {settings.MAX_UPLOAD_SIZE // (1024*1024)}MB"
        )

    # Validate PDF content
    temp_path = f"/tmp/temp_{uuid.uuid4()}.pdf"
    try:
        async with aiofiles.open(temp_path, 'wb') as f:
            await f.write(file_content)

        if not pdf_processor.validate_pdf(temp_path):
            raise HTTPException(status_code=400, detail="Invalid PDF file")

    except Exception as e:
        if os.path.exists(temp_path):
            os.remove(temp_path)
        raise HTTPException(status_code=400, detail=f"File validation failed: {str(e)}")

    # Generate unique filename
    file_id = str(uuid.uuid4())
    filename = f"{file_id}.pdf"
    upload_path = os.path.join(settings.UPLOAD_DIR, filename)

    # Ensure upload directory exists
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)

    # Save file
    try:
        shutil.move(temp_path, upload_path)
    except Exception as e:
        if os.path.exists(temp_path):
            os.remove(temp_path)
        raise HTTPException(status_code=500, detail=f"Failed to save file: {str(e)}")

    # Create conversion job
    try:
        job = ConversionJob(
            filename=filename,
            original_filename=file.filename,
            file_size=len(file_content),
            output_format=format_enum,
            upload_path=upload_path,
            status=ConversionStatus.PENDING
        )

        db.add(job)
        db.commit()
        db.refresh(job)

        return FileUploadResponse(
            job_id=job.id,
            filename=file.filename,
            file_size=len(file_content),
            status=ConversionStatus.PENDING,
            message="File uploaded successfully. Conversion job created."
        )

    except Exception as e:
        # Cleanup file if job creation fails
        if os.path.exists(upload_path):
            os.remove(upload_path)
        raise HTTPException(status_code=500, detail=f"Failed to create conversion job: {str(e)}")


@router.get("/jobs/{job_id}")
async def get_job_status(job_id: int, db: Session = Depends(get_db)):
    """
    Get the status of a conversion job
    """
    job = db.query(ConversionJob).filter(ConversionJob.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    return {
        "job_id": job.id,
        "status": job.status.value,
        "filename": job.original_filename,
        "output_format": job.output_format.value,
        "created_at": job.created_at,
        "processing_started_at": job.processing_started_at,
        "processing_completed_at": job.processing_completed_at,
        "error_message": job.error_message
    }
