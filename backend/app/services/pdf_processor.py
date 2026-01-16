"""
PDF processing service for extracting text and metadata from PDF files
"""
import logging
from pathlib import Path
from typing import Dict, List, Optional, Tuple
import fitz  # PyMuPDF

from app.core.config import settings

logger = logging.getLogger(__name__)


class PDFProcessor:
    """Service for processing PDF files"""

    def __init__(self):
        self.max_file_size = settings.MAX_UPLOAD_SIZE

    def extract_text(self, file_path: str) -> Tuple[str, Dict[str, any]]:
        """
        Extract text content from PDF file

        Args:
            file_path: Path to the PDF file

        Returns:
            Tuple of (extracted_text, metadata_dict)

        Raises:
            ValueError: If file is invalid or processing fails
        """
        try:
            # Check file size
            file_size = Path(file_path).stat().st_size
            if file_size > self.max_file_size:
                raise ValueError(f"File size {file_size} exceeds maximum allowed size {self.max_file_size}")

            # Open PDF document
            doc = fitz.open(file_path)

            # Extract metadata
            metadata = self._extract_metadata(doc)

            # Extract text from all pages
            text_content = []
            for page_num in range(len(doc)):
                page = doc.load_page(page_num)
                text = page.get_text()
                text_content.append(f"Page {page_num + 1}:\n{text}\n")

            # Close document
            doc.close()

            full_text = "\n".join(text_content)
            logger.info(f"Successfully extracted {len(full_text)} characters from {len(text_content)} pages")

            return full_text, metadata

        except Exception as e:
            logger.error(f"Error processing PDF {file_path}: {str(e)}")
            raise ValueError(f"Failed to process PDF: {str(e)}")

    def _extract_metadata(self, doc: fitz.Document) -> Dict[str, any]:
        """
        Extract metadata from PDF document

        Args:
            doc: PyMuPDF document object

        Returns:
            Dictionary containing metadata
        """
        metadata = doc.metadata
        page_count = len(doc)

        return {
            "title": metadata.get("title", ""),
            "author": metadata.get("author", ""),
            "subject": metadata.get("subject", ""),
            "creator": metadata.get("creator", ""),
            "producer": metadata.get("producer", ""),
            "page_count": page_count,
            "file_size": doc.stream.capacity if hasattr(doc.stream, 'capacity') else 0,
        }

    def analyze_content_structure(self, text: str) -> Dict[str, any]:
        """
        Analyze the structure of extracted text content

        Args:
            text: Extracted text content

        Returns:
            Dictionary containing content analysis
        """
        lines = text.split('\n')
        sections = []
        current_section = {"title": "", "content": [], "level": 0}

        for line in lines:
            line = line.strip()
            if not line:
                continue

            # Simple heuristic for detecting section headers
            if self._is_section_header(line):
                if current_section["content"]:
                    sections.append(current_section)

                current_section = {
                    "title": line,
                    "content": [],
                    "level": self._get_header_level(line)
                }
            else:
                current_section["content"].append(line)

        # Add the last section
        if current_section["content"]:
            sections.append(current_section)

        return {
            "sections": sections,
            "total_lines": len(lines),
            "estimated_reading_time": self._estimate_reading_time(text),
            "content_type": self._classify_content_type(text)
        }

    def _is_section_header(self, line: str) -> bool:
        """Check if a line appears to be a section header"""
        # Simple heuristics for detecting headers
        if len(line) > 50:  # Too long to be a header
            return False
        if line.isupper():  # All caps
            return True
        if line.endswith(':'):  # Ends with colon
            return True
        if len(line.split()) <= 10 and not line.endswith('.'):  # Short line, not ending with period
            return True
        return False

    def _get_header_level(self, line: str) -> int:
        """Determine header level (1-3)"""
        if line.isupper():
            return 1
        elif ':' in line:
            return 2
        else:
            return 3

    def _estimate_reading_time(self, text: str) -> int:
        """Estimate reading time in minutes (assuming 200 words per minute)"""
        words = len(text.split())
        return max(1, words // 200)

    def _classify_content_type(self, text: str) -> str:
        """Classify the type of content (tutorial, guide, manual, etc.)"""
        text_lower = text.lower()

        if any(keyword in text_lower for keyword in ['tutorial', 'guide', 'how to', 'step by step']):
            return 'tutorial'
        elif any(keyword in text_lower for keyword in ['manual', 'documentation', 'reference']):
            return 'manual'
        elif any(keyword in text_lower for keyword in ['lesson', 'course', 'learning']):
            return 'lesson'
        else:
            return 'document'

    def validate_pdf(self, file_path: str) -> bool:
        """
        Validate that the file is a valid PDF

        Args:
            file_path: Path to the file

        Returns:
            True if valid PDF, False otherwise
        """
        try:
            doc = fitz.open(file_path)
            page_count = len(doc)
            doc.close()
            return page_count > 0
        except Exception:
            return False
