"""
Simplified file upload endpoints using file-based storage
No database required
"""
import os
import uuid
import logging
from pathlib import Path
from fastapi import APIRouter, File, UploadFile, HTTPException, Form
from pydantic import BaseModel
from typing import Optional

from app.core.config import settings
from app.services.storage_service import storage, OutputFormat
from app.services.pdf_processor import PDFProcessor

router = APIRouter()
logger = logging.getLogger(__name__)

# Initialize services
pdf_processor = PDFProcessor()

# Ensure upload directory exists
upload_dir = Path(settings.UPLOAD_DIR)
upload_dir.mkdir(parents=True, exist_ok=True)


class FileUploadResponse(BaseModel):
    """Response for file upload"""
    job_id: str
    filename: str
    message: str


@router.post("/upload", response_model=FileUploadResponse)
async def upload_pdf(
    file: UploadFile = File(...),
    output_format: str = Form(...)
):
    """
    Upload a PDF file and create a conversion job
    """
    # Validate file type
    if not file.filename.endswith('.pdf'):
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are allowed"
        )

    # Validate output format
    try:
        format_enum = OutputFormat(output_format)
    except ValueError:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid output format. Must be one of: {[f.value for f in OutputFormat]}"
        )

    try:
        # Generate unique filename
        file_ext = os.path.splitext(file.filename)[1]
        unique_filename = f"{uuid.uuid4()}{file_ext}"
        file_path = upload_dir / unique_filename

        # Save uploaded file
        content = await file.read()

        # Check file size
        file_size = len(content)
        if file_size > settings.MAX_UPLOAD_SIZE:
            raise HTTPException(
                status_code=400,
                detail=f"File size exceeds maximum allowed size of {settings.MAX_UPLOAD_SIZE} bytes"
            )

        with open(file_path, "wb") as f:
            f.write(content)

        # Validate PDF
        if not pdf_processor.validate_pdf(str(file_path)):
            os.remove(file_path)
            raise HTTPException(
                status_code=400,
                detail="Invalid or corrupted PDF file"
            )

        # Create job in storage
        job_id = storage.create_job(
            filename=unique_filename,
            original_filename=file.filename,
            file_size=file_size,
            output_format=output_format,
            upload_path=str(file_path)
        )

        logger.info(f"File uploaded successfully: {file.filename} -> job {job_id}")

        return FileUploadResponse(
            job_id=job_id,
            filename=file.filename,
            message="File uploaded successfully"
        )

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error uploading file: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Upload failed: {str(e)}")
