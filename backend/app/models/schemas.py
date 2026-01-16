"""
Pydantic models for API request/response schemas
"""
from datetime import datetime
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field
import enum


class OutputFormat(str, enum.Enum):
    """Supported output formats"""
    VIDEO = "video"
    COMIC = "comic"
    STEPS = "steps"


class ConversionStatus(str, enum.Enum):
    """Status of a conversion job"""
    PENDING = "pending"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"


# File Upload Schemas
class FileUploadResponse(BaseModel):
    """Response for file upload"""
    job_id: int
    filename: str
    file_size: int
    status: ConversionStatus
    message: str


# Conversion Job Schemas
class ConversionJobBase(BaseModel):
    """Base schema for conversion job"""
    filename: str
    original_filename: str
    file_size: int
    output_format: OutputFormat
    status: ConversionStatus = ConversionStatus.PENDING


class ConversionJobCreate(BaseModel):
    """Schema for creating a conversion job"""
    output_format: OutputFormat = Field(..., description="Desired output format")


class ConversionJobResponse(ConversionJobBase):
    """Response schema for conversion job"""
    id: int
    upload_path: Optional[str] = None
    result_path: Optional[str] = None
    error_message: Optional[str] = None
    processing_started_at: Optional[datetime] = None
    processing_completed_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class ConversionJobList(BaseModel):
    """Schema for listing conversion jobs"""
    jobs: List[ConversionJobResponse]
    total: int
    page: int
    page_size: int


# Conversion Result Schemas
class StepData(BaseModel):
    """Schema for individual step data"""
    number: int
    title: str
    description: str
    details: str


class ComicPageData(BaseModel):
    """Schema for comic page data"""
    id: int
    title: str
    query: str
    image_path: Optional[str] = None


class ConversionResultBase(BaseModel):
    """Base schema for conversion result"""
    job_id: int
    content_type: str
    title: Optional[str] = None
    description: Optional[str] = None


class ConversionResultResponse(ConversionResultBase):
    """Response schema for conversion result"""
    id: int
    content_data: Optional[Dict[str, Any]] = None
    video_path: Optional[str] = None
    comic_images: Optional[List[str]] = None
    steps_data: Optional[List[StepData]] = None
    created_at: datetime

    class Config:
        from_attributes = True


# Chatbot Schemas
class ChatMessage(BaseModel):
    """Schema for chatbot messages"""
    role: str = Field(..., description="Role of the message sender (user/bot)")
    content: str = Field(..., description="Message content")


class ChatRequest(BaseModel):
    """Request schema for chatbot"""
    message: str = Field(..., description="User message")


class ChatResponse(BaseModel):
    """Response schema for chatbot"""
    message: ChatMessage
    job_id: Optional[int] = None


# API Response Schemas
class APIResponse(BaseModel):
    """Generic API response"""
    success: bool
    message: str
    data: Optional[Dict[str, Any]] = None


class ErrorResponse(BaseModel):
    """Error response schema"""
    success: bool = False
    message: str
    error_code: Optional[str] = None
    details: Optional[Dict[str, Any]] = None
