"""
Simple file-based storage system for conversion jobs
Replaces database with JSON files for simplicity
"""
import json
import os
import uuid
from datetime import datetime
from pathlib import Path
from typing import Dict, List, Optional, Any
from enum import Enum
import logging

logger = logging.getLogger(__name__)


class ConversionStatus(str, Enum):
    """Status of a conversion job"""
    PENDING = "pending"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"


class OutputFormat(str, Enum):
    """Supported output formats"""
    VIDEO = "video"
    COMIC = "comic"
    STEPS = "steps"
    AUDIOBOOK = "audiobook"


class FileStorage:
    """Simple file-based storage for conversion jobs"""

    def __init__(self, storage_dir: str = "/tmp/documorph/storage"):
        self.storage_dir = Path(storage_dir)
        self.jobs_dir = self.storage_dir / "jobs"
        self.results_dir = self.storage_dir / "results"

        # Create directories
        self.jobs_dir.mkdir(parents=True, exist_ok=True)
        self.results_dir.mkdir(parents=True, exist_ok=True)

    def _get_job_path(self, job_id: str) -> Path:
        """Get path to job JSON file"""
        return self.jobs_dir / f"{job_id}.json"

    def _get_result_path(self, job_id: str) -> Path:
        """Get path to result JSON file"""
        return self.results_dir / f"{job_id}.json"

    def create_job(
        self,
        filename: str,
        original_filename: str,
        file_size: int,
        output_format: str,
        upload_path: str
    ) -> str:
        """Create a new conversion job"""
        job_id = str(uuid.uuid4())

        job_data = {
            "id": job_id,
            "filename": filename,
            "original_filename": original_filename,
            "file_size": file_size,
            "output_format": output_format,
            "status": ConversionStatus.PENDING.value,
            "upload_path": upload_path,
            "error_message": None,
            "created_at": datetime.utcnow().isoformat(),
            "processing_started_at": None,
            "processing_completed_at": None
        }

        job_path = self._get_job_path(job_id)
        with open(job_path, 'w') as f:
            json.dump(job_data, f, indent=2)

        logger.info(f"Created job {job_id}")
        return job_id

    def get_job(self, job_id: str) -> Optional[Dict]:
        """Get job data by ID"""
        job_path = self._get_job_path(job_id)

        if not job_path.exists():
            return None

        with open(job_path, 'r') as f:
            return json.load(f)

    def update_job(self, job_id: str, **kwargs) -> bool:
        """Update job fields"""
        job = self.get_job(job_id)
        if not job:
            return False

        job.update(kwargs)
        job["updated_at"] = datetime.utcnow().isoformat()

        job_path = self._get_job_path(job_id)
        with open(job_path, 'w') as f:
            json.dump(job, f, indent=2)

        return True

    def update_job_status(
        self,
        job_id: str,
        status: ConversionStatus,
        error_message: Optional[str] = None
    ) -> bool:
        """Update job status"""
        updates = {"status": status.value}

        if status == ConversionStatus.PROCESSING:
            updates["processing_started_at"] = datetime.utcnow().isoformat()
        elif status in [ConversionStatus.COMPLETED, ConversionStatus.FAILED]:
            updates["processing_completed_at"] = datetime.utcnow().isoformat()

        if error_message:
            updates["error_message"] = error_message

        return self.update_job(job_id, **updates)

    def save_result(
        self,
        job_id: str,
        content_type: str,
        title: str = "",
        description: str = "",
        **result_data
    ) -> bool:
        """Save conversion result"""
        result = {
            "job_id": job_id,
            "content_type": content_type,
            "title": title,
            "description": description,
            "created_at": datetime.utcnow().isoformat(),
            **result_data
        }

        result_path = self._get_result_path(job_id)
        with open(result_path, 'w') as f:
            json.dump(result, f, indent=2)

        logger.info(f"Saved result for job {job_id}")
        return True

    def get_result(self, job_id: str) -> Optional[Dict]:
        """Get conversion result by job ID"""
        result_path = self._get_result_path(job_id)

        if not result_path.exists():
            return None

        with open(result_path, 'r') as f:
            return json.load(f)

    def list_jobs(self, limit: int = 10, skip: int = 0) -> List[Dict]:
        """List all jobs (most recent first)"""
        job_files = sorted(
            self.jobs_dir.glob("*.json"),
            key=lambda p: p.stat().st_mtime,
            reverse=True
        )

        jobs = []
        for job_file in job_files[skip:skip+limit]:
            with open(job_file, 'r') as f:
                jobs.append(json.load(f))

        return jobs

    def delete_job(self, job_id: str) -> bool:
        """Delete a job and its result"""
        job_path = self._get_job_path(job_id)
        result_path = self._get_result_path(job_id)

        deleted = False
        if job_path.exists():
            job_path.unlink()
            deleted = True

        if result_path.exists():
            result_path.unlink()

        return deleted


# Global storage instance
storage = FileStorage()
