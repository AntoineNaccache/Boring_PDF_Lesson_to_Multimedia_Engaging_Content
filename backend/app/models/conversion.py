"""
Database models for PDF conversion jobs
"""
from datetime import datetime
from typing import Optional
from sqlalchemy import Column, Integer, String, DateTime, Text, Enum, ForeignKey
from sqlalchemy.orm import relationship
import enum

from app.core.database import Base


class ConversionStatus(str, enum.Enum):
    """Status of a conversion job"""
    PENDING = "pending"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"


class OutputFormat(str, enum.Enum):
    """Supported output formats"""
    VIDEO = "video"
    COMIC = "comic"
    STEPS = "steps"
    AUDIOBOOK = "audiobook"


class ConversionJob(Base):
    """Model for PDF conversion jobs"""
    __tablename__ = "conversion_jobs"

    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String(255), nullable=False)
    original_filename = Column(String(255), nullable=False)
    file_size = Column(Integer, nullable=False)
    output_format = Column(Enum(OutputFormat), nullable=False)
    status = Column(Enum(ConversionStatus), default=ConversionStatus.PENDING)
    error_message = Column(Text, nullable=True)

    # File paths
    upload_path = Column(String(500), nullable=True)
    result_path = Column(String(500), nullable=True)

    # Processing metadata
    processing_started_at = Column(DateTime, nullable=True)
    processing_completed_at = Column(DateTime, nullable=True)

    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def __repr__(self):
        return f"<ConversionJob(id={self.id}, filename={self.filename}, status={self.status})>"


class ConversionResult(Base):
    """Model for conversion results and metadata"""
    __tablename__ = "conversion_results"

    id = Column(Integer, primary_key=True, index=True)
    job_id = Column(Integer, ForeignKey("conversion_jobs.id"), nullable=False)
    content_type = Column(String(50), nullable=False)  # video, comic, steps
    title = Column(String(255), nullable=True)
    description = Column(Text, nullable=True)
    content_data = Column(Text, nullable=True)  # JSON data for structured content

    # File paths for generated content
    video_path = Column(String(500), nullable=True)
    audio_path = Column(String(500), nullable=True)  # Path to audiobook MP3
    audio_script = Column(Text, nullable=True)  # Audiobook script text
    comic_images = Column(Text, nullable=True)  # JSON array of image paths
    steps_data = Column(Text, nullable=True)  # JSON data for step-by-step content

    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    job = relationship("ConversionJob", back_populates="results")

    def __repr__(self):
        return f"<ConversionResult(id={self.id}, job_id={self.job_id}, type={self.content_type})>"


# Add relationships
ConversionJob.results = relationship("ConversionResult", order_by=ConversionResult.id, back_populates="job")
