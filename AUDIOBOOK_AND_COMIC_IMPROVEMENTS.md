# Audiobook & Comic Book Improvements

## Overview
This document describes the enhancements made to add ElevenLabs TTS for audiobooks and improve comic book generation with better AI-generated images.

## 🎙️ Audiobook Generation with ElevenLabs

### Features
- **Professional Text-to-Speech**: Uses ElevenLabs API for high-quality voice synthesis
- **Engaging Script Generation**: AI transforms PDF content into conversational audiobook scripts
- **Natural Pauses**: Scripts include pause markers for natural speech flow
- **Multiple Voices**: Support for different ElevenLabs voice options
- **MP3 Output**: Generates downloadable MP3 audiobook files

### Implementation

#### New Files Created
- `backend/app/services/audiobook_service.py` - Complete audiobook generation service

#### Modified Files
- `backend/requirements.txt` - Added `elevenlabs==1.18.0`
- `backend/app/core/config.py` - Added ElevenLabs configuration
- `backend/app/models/conversion.py` - Added `AUDIOBOOK` format and audio fields
- `backend/app/api/endpoints/conversions.py` - Added audiobook processing logic
- `backend/.env` - Added ElevenLabs API key configuration

### Configuration

Add to your `backend/.env` file:

```env
# ElevenLabs Configuration
ELEVENLABS_API_KEY=your-elevenlabs-api-key-here
ELEVENLABS_VOICE_ID=21m00Tcm4TlvDq8ikWAM  # Default: Rachel voice
```

**Getting Your API Key:**
1. Sign up at [ElevenLabs](https://elevenlabs.io/)
2. Go to your profile settings
3. Copy your API key
4. Paste it in the `.env` file

**Available Voices:**
- Default: `21m00Tcm4TlvDq8ikWAM` (Rachel - warm, educational)
- You can get other voice IDs from your ElevenLabs dashboard
- The service can list all available voices programmatically

### How It Works

1. **Script Generation**
   ```python
   # AI generates engaging audiobook script from PDF text
   script = await audiobook_service.generate_audiobook_script(text, title)
   ```
   - Converts academic text to conversational style
   - Adds natural pauses: `[pause]`, `[brief pause]`, `[long pause]`
   - Includes rhetorical questions to engage listeners
   - Warm teaching tone

2. **Audio Synthesis**
   ```python
   # ElevenLabs converts script to speech
   audio_path = await audiobook_service.generate_audio_file(script, job_id)
   ```
   - Removes pause markers for TTS
   - Uses high-quality voice models
   - Generates MP3 at 44.1kHz, 128kbps
   - Optimized voice settings for education content

3. **Complete Pipeline**
   ```python
   # Full audiobook creation
   script, audio_path = await audiobook_service.create_audiobook(
       text=text,
       job_id=job_id,
       title=title
   )
   ```

### Database Schema

New columns in `conversion_results` table:

```sql
audio_path VARCHAR(500)      -- Path to MP3 file
audio_script TEXT            -- Generated script with pause markers
```

Run the migration:
```bash
psql -d documorph -f backend/add_audiobook_support.sql
```

### API Usage

**Start Audiobook Conversion:**
```bash
POST /api/v1/conversions/jobs/{job_id}/process
# Job must have output_format="audiobook"
```

**Get Audiobook Result:**
```bash
GET /api/v1/conversions/jobs/{job_id}/result

# Response includes:
{
  "audio_path": "/path/to/audiobook_job_123.mp3",
  "audio_script": "Welcome to this audiobook...",
  "content_data": {
    "script": "...",
    "audio_url": "...",
    "title": "Audiobook Title"
  }
}
```

## 🎨 Enhanced Comic Book Generation

### Improvements

1. **Better Prompt Engineering**
   - Detailed DALL-E prompts with specific style instructions
   - Comic book art style specifications (bold ink lines, vibrant colors)
   - Dynamic camera angles and composition
   - Educational overlays (labels, equations, diagrams)

2. **Higher Quality Images**
   - Portrait orientation: 1024x1792 (better for comic pages)
   - HD quality setting for crisp artwork
   - Dramatic lighting and mood specifications

3. **Automatic Image Generation**
   - Generates actual images during comic creation
   - Each page gets a unique AI-generated illustration
   - Images stored with their URLs in the database

4. **Enhanced Visual Storytelling**
   - 4-6 pages per comic (vs. previous 4)
   - Dramatic titles and action-packed scenes
   - Educational content visualized as superhero-style narratives
   - Better color palette specifications

### Example Comic Prompt

**Before:**
```
"comic book style illustration of starting a tutorial"
```

**After:**
```
"Comic book style illustration, bold ink lines, vibrant colors, 4K resolution.
A hero mathematician stands before a glowing complex plane with swirling
polynomial curves. Dynamic low-angle shot. Educational labels show 'Root 1'
and 'Root 2'. Color palette: midnight blue, emerald green, gold.
Mood: triumphant discovery."
```

### Implementation Details

#### Modified Methods

**`generate_comic_pages()` in `ai_service.py`:**
- Enhanced GPT-4 prompt for better comic descriptions
- Increased max_tokens from 1500 to 2500
- Higher temperature (0.8) for more creative outputs
- Automatic image generation per page
- Better JSON parsing with markdown handling

**New Method: `generate_comic_image()`:**
- Dedicated comic image generation
- Portrait orientation for comic pages
- HD quality setting
- Optimized for educational comic style

### Comic Generation Flow

```
PDF Text
  ↓
GPT-4 generates detailed comic page descriptions
  ↓
For each page:
  - Create dramatic title
  - Generate detailed DALL-E prompt
  ↓
DALL-E generates high-quality image
  ↓
Store image URL in database
  ↓
Return comic with embedded images
```

## 📊 Comparison: Before vs After

### Audiobook

| Aspect | Before | After |
|--------|--------|-------|
| Output | Text script only | MP3 audio file + script |
| Voice | None | Professional ElevenLabs TTS |
| Quality | N/A | 44.1kHz, 128kbps MP3 |
| Style | Academic | Conversational, engaging |
| Pauses | None | Natural speech pauses |

### Comic Books

| Aspect | Before | After |
|--------|--------|-------|
| Images | Prompts only | Actual AI-generated images |
| Quality | N/A | HD, 1024x1792 |
| Pages | 4 | 4-6 |
| Detail | Basic descriptions | Detailed visual storytelling |
| Style | Generic | Comic book art style |
| Educational | Minimal | Labels, equations, diagrams |

## 🚀 Usage Instructions

### 1. Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### 2. Configure API Keys

Edit `backend/.env`:
```env
OPENAI_API_KEY=your-openai-key
ELEVENLABS_API_KEY=your-elevenlabs-key
```

### 3. Run Database Migration

```bash
# If using PostgreSQL
psql -d documorph -f add_audiobook_support.sql

# Or let SQLAlchemy create the columns automatically
python -c "from app.core.database import engine, Base; from app.models.conversion import *; Base.metadata.create_all(engine)"
```

### 4. Start the Backend

```bash
uvicorn app.main:app --reload
```

### 5. Test Audiobook Generation

```bash
# Upload PDF
curl -X POST http://localhost:8000/api/v1/files/upload \
  -F "file=@lesson.pdf" \
  -F "output_format=audiobook"

# Start conversion
curl -X POST http://localhost:8000/api/v1/conversions/jobs/1/process

# Get result (wait for completion)
curl http://localhost:8000/api/v1/conversions/jobs/1/result
```

### 6. Test Comic Generation

```bash
# Upload PDF with comic format
curl -X POST http://localhost:8000/api/v1/files/upload \
  -F "file=@lesson.pdf" \
  -F "output_format=comic"

# Start conversion (images will be generated automatically)
curl -X POST http://localhost:8000/api/v1/conversions/jobs/2/process

# Get result with image URLs
curl http://localhost:8000/api/v1/conversions/jobs/2/result
```

## 💡 Tips & Best Practices

### Audiobook
- Use clear, well-structured PDF content for best results
- Longer content works well (ElevenLabs handles up to ~50,000 characters)
- Choose appropriate voice based on subject matter
- Script is saved separately so you can regenerate with different voices

### Comic Books
- Mathematical and scientific content works great
- Complex concepts get visualized dramatically
- Best with 3-10 pages of source material
- Each page focuses on one key concept

## 🔧 Customization

### Change Audiobook Voice

```python
# Use different voice
script, audio = await audiobook_service.create_audiobook(
    text=text,
    job_id=job_id,
    voice_id="your-voice-id-here"
)

# List available voices
voices = audiobook_service.get_available_voices()
```

### Adjust Comic Style

Edit the prompt in `ai_service.py` line 98-119 to change:
- Number of pages
- Art style
- Color palette
- Mood and tone
- Level of educational detail

## 📝 Cost Estimates

### Per Audiobook (10-page PDF)
- Script generation (GPT-4): ~$0.10
- Audio synthesis (ElevenLabs): ~$0.50-1.00
- **Total: ~$0.60-1.10**

### Per Comic (6 pages with images)
- Script generation (GPT-4): ~$0.15
- Image generation (DALL-E 3 HD): ~$0.48 ($0.08 per image × 6)
- **Total: ~$0.63**

## 🐛 Troubleshooting

### Audiobook Issues

**"ElevenLabs API error"**
- Check your API key is valid
- Ensure you have credits in your ElevenLabs account
- Verify the voice ID exists

**"Audio file not found"**
- Check `RESULTS_DIR` in `.env` is writable
- Ensure `/tmp/documorph/results/audiobooks` directory exists

### Comic Issues

**"Failed to generate image"**
- Check OpenAI API key and credits
- Some prompts may be rejected by content policy
- Try regenerating or simplifying the content

**"No images in result"**
- Check logs for DALL-E errors
- Images are generated sequentially (may take 1-2 min per page)
- Ensure good internet connection

## 📚 Example Output

See the `Examples/` directory for sample outputs:
- `Examples/Audio_Books/Example_audio_book.txt` - Sample script
- `Examples/Comic_Books/Example_Comic_Book.txt` - Sample comic description

## 🎯 Next Steps

Future enhancements could include:
- Voice selection UI in frontend
- Audio player integration
- Comic panel layout (multi-image per page)
- Audiobook chapters with timestamps
- Background music and sound effects
- Multiple language support
- Custom voice cloning

## 📞 Support

For issues or questions:
1. Check the logs: `backend/app/logs/`
2. Verify API keys are valid
3. Ensure all dependencies are installed
4. Check the GitHub issues page
