# Simplified Setup Guide

## Overview

The project has been simplified to remove all database dependencies. It now uses:
- ✅ **File-based storage** (JSON files) instead of PostgreSQL
- ✅ **No Redis required**
- ✅ **Fewer dependencies** = faster setup
- ✅ **Integrated prompts** from the Prompts/ folder directly in the code

## What Changed

### Removed
- ❌ PostgreSQL database
- ❌ Redis queue
- ❌ Alembic migrations
- ❌ SQLAlchemy ORM
- ❌ Database connection pooling

### Added
- ✅ Simple file-based job storage (`storage_service.py`)
- ✅ Jobs stored as JSON files in `/tmp/documorph/storage/`
- ✅ Integrated prompts from `Prompts/` folder:
  - `Prompt_PDF_to_audio_book.txt` → `audiobook_service.py`
  - `Prompt_PDF_to_video_script.txt` → `ai_service.py` (video)
  - `Prompt_to_comic_book.txt` → `ai_service.py` (comic)

## Quick Start

### 1. Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

**New simplified requirements:**
- FastAPI (web framework)
- OpenAI (AI generation)
- ElevenLabs (text-to-speech)
- PyMuPDF (PDF processing)
- Pillow (image handling)

### 2. Configure API Keys

Edit `backend/.env`:

```env
# REQUIRED: Add your OpenAI API key
OPENAI_API_KEY=your-openai-api-key-here

# REQUIRED for audiobooks: Add your ElevenLabs API key
ELEVENLABS_API_KEY=your-elevenlabs-api-key-here
```

**Get API Keys:**
- OpenAI: https://platform.openai.com/api-keys
- ElevenLabs: https://elevenlabs.io/ → Profile → API Key

### 3. Start the Backend

```bash
cd backend
uvicorn app.main:app --reload
```

Backend runs at: **http://localhost:8000**

### 4. Start the Frontend (optional)

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: **http://localhost:3000**

## API Usage

### Upload a PDF

```bash
curl -X POST http://localhost:8000/api/v1/files/upload \
  -F "file=@your-lesson.pdf" \
  -F "output_format=audiobook"
```

Output formats: `audiobook`, `comic`, `video`, `steps`

### Start Conversion

```bash
curl -X POST http://localhost:8000/api/v1/conversions/jobs/{job_id}/process
```

### Check Status

```bash
curl http://localhost:8000/api/v1/conversions/jobs/{job_id}/status
```

### Get Result

```bash
curl http://localhost:8000/api/v1/conversions/jobs/{job_id}/result
```

## File Structure

```
/tmp/documorph/
├── uploads/              # Uploaded PDF files
├── results/
│   ├── audiobooks/       # Generated MP3 files
│   └── comics/           # (future) Comic images
└── storage/
    ├── jobs/             # Job metadata (JSON)
    └── results/          # Conversion results (JSON)
```

## Features

### 1. Audiobook Generation
- Uses prompts from `Prompt_PDF_to_audio_book.txt`
- Engaging storyteller narration style
- ElevenLabs TTS for professional voice
- Outputs: Script + MP3 file

### 2. Comic Book Generation
- Uses prompts from `Prompt_to_comic_book.txt`
- 4-6 dynamic comic panels
- DALL-E HD images (1024x1792)
- Educational + visually dramatic

### 3. Video Script Generation
- Uses prompts from `Prompt_PDF_to_video_script.txt`
- 2-minute engaging scripts
- Hook → Core → Why It Matters → Closer
- Includes visual cues for animations

### 4. Step-by-Step Guide
- Structured learning content
- Clear numbered steps
- Detailed explanations

## Benefits of Simplified Setup

| Aspect | Before | After |
|--------|--------|-------|
| Setup Time | 15-20 min | 5 min |
| Dependencies | 20+ packages | 13 packages |
| External Services | PostgreSQL + Redis | None |
| Maintenance | Complex | Simple |
| Deployment | Docker required | Single command |
| Cost | Database hosting | Just API keys |

## Storage Details

### Job Storage Format

```json
{
  "id": "uuid-here",
  "filename": "unique-name.pdf",
  "original_filename": "my-lesson.pdf",
  "file_size": 1234567,
  "output_format": "audiobook",
  "status": "completed",
  "upload_path": "/tmp/documorph/uploads/...",
  "created_at": "2026-01-16T...",
  "processing_started_at": "2026-01-16T...",
  "processing_completed_at": "2026-01-16T..."
}
```

### Result Storage Format

```json
{
  "job_id": "uuid-here",
  "content_type": "audiobook",
  "title": "Galois Theory Lesson",
  "description": "Converted from...",
  "audio_script": "Have you ever wondered...",
  "audio_path": "/tmp/documorph/results/audiobooks/audiobook_job_xxx.mp3",
  "created_at": "2026-01-16T..."
}
```

## Troubleshooting

### "No module named 'app.core.database'"
**Solution:** The old database code has been removed. Make sure you're using the updated code.

### "File not found" errors
**Solution:** The app creates directories automatically. If issues persist:
```bash
mkdir -p /tmp/documorph/{uploads,results/audiobooks,storage/{jobs,results}}
```

### API Keys not working
**Solution:**
1. Check `.env` file has correct keys
2. No quotes around keys
3. Restart the server after editing `.env`

### ElevenLabs errors
**Solution:**
- Ensure you have credits in your ElevenLabs account
- Check API key is valid
- Verify voice ID exists (default: `21m00Tcm4TlvDq8ikWAM`)

## Development

### Running Tests

```bash
cd backend
pytest
```

### Adding New Output Formats

1. Add to `OutputFormat` enum in `storage_service.py`
2. Add processing logic in `conversions_simple.py`
3. Create service method if needed

### Customizing Prompts

Prompts are now directly in the code:
- Audiobook: `backend/app/services/audiobook_service.py` line 44-90
- Video: `backend/app/services/ai_service.py` line 189-233
- Comic: `backend/app/services/ai_service.py` line 98-142

## Migration from Old Version

If you have the old database version:

1. **Backup data:** Export any important jobs/results
2. **Install new requirements:**
   ```bash
   pip install -r requirements.txt --force-reinstall
   ```
3. **Start fresh:** Old jobs won't carry over (stored in database)
4. **Test:** Upload a new PDF and verify it works

## Production Deployment

For production, consider:

1. **Persistent Storage:** Change `/tmp` paths to permanent location
2. **Monitoring:** Add logging service (e.g., CloudWatch)
3. **API Keys:** Use environment variables or secrets manager
4. **Scaling:** Use async workers for job processing
5. **Backup:** Regularly backup `/tmp/documorph/storage/`

## Cost Estimates

Per conversion (10-page PDF):
- **Audiobook**: $0.60-1.10 (GPT-4 + ElevenLabs)
- **Comic (6 panels)**: $0.63 (GPT-4 + DALL-E 3 HD)
- **Video Script**: $0.10 (GPT-4 only)
- **Steps**: $0.05 (GPT-4 only)

## Support

Issues? Check:
1. Backend logs: Terminal where uvicorn is running
2. Storage files: `/tmp/documorph/storage/jobs/*.json`
3. API docs: http://localhost:8000/docs

## Next Steps

- [ ] Add authentication (optional)
- [ ] Implement file download endpoints
- [ ] Add batch processing
- [ ] Create admin dashboard
- [ ] Add webhook notifications
- [ ] Implement caching for repeated PDFs

---

**Enjoy your simplified, database-free PDF to multimedia converter!** 🚀
