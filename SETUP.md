# DocuMorph - Complete Setup Guide

This guide will help you get the entire DocuMorph application running, including the frontend, backend, and PDF chatbot processor.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** 18+ (for frontend)
- **Python** 3.11+ (for backend)
- **Docker** and **Docker Compose** (recommended for easy setup)
- **PostgreSQL** 15+ (if not using Docker)
- **Redis** (if not using Docker)
- **OpenAI API Key** (required for AI features)

## Quick Start with Docker (Recommended)

### 1. Set Up Environment Variables

#### Backend Environment Variables
Create `/backend/.env` file:

```bash
cd backend
cp .env.example .env
```

Edit `.env` and add your OpenAI API key:

```env
OPENAI_API_KEY=your-openai-api-key-here
```

#### Frontend Environment Variables
Create `/frontend/.env.local` file:

```bash
cd ../frontend
touch .env.local
```

Add the following:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
```

### 2. Start All Services with Docker Compose

From the project root directory:

```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down
```

This will start:
- **PostgreSQL** on port 5432
- **Redis** on port 6379
- **Backend API** on port 8000
- **Frontend** on port 3000

### 3. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs

## Manual Setup (Without Docker)

### 1. Set Up Backend

#### Install PostgreSQL and Redis

**macOS:**
```bash
brew install postgresql@15 redis
brew services start postgresql@15
brew services start redis
```

**Ubuntu/Debian:**
```bash
sudo apt-get update
sudo apt-get install postgresql postgresql-contrib redis-server
sudo systemctl start postgresql
sudo systemctl start redis-server
```

#### Create Database

```bash
# Connect to PostgreSQL
psql postgres

# In psql shell:
CREATE DATABASE documorph;
CREATE USER documorph WITH PASSWORD 'password';
GRANT ALL PRIVILEGES ON DATABASE documorph TO documorph;
\q
```

#### Set Up Python Environment

```bash
cd backend

# Create virtual environment
python3 -m venv venv

# Activate virtual environment
# On macOS/Linux:
source venv/bin/activate
# On Windows:
# venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
```

#### Configure Backend Environment

Create `/backend/.env`:

```env
# Database
DATABASE_URL=postgresql://documorph:password@localhost:5432/documorph

# Redis
REDIS_URL=redis://localhost:6379/0

# OpenAI API Key (REQUIRED)
OPENAI_API_KEY=your-openai-api-key-here

# File Storage
UPLOAD_DIR=/tmp/documorph/uploads
RESULTS_DIR=/tmp/documorph/results

# Create upload directories
mkdir -p /tmp/documorph/uploads
mkdir -p /tmp/documorph/results
```

#### Start Backend Server

```bash
# From backend directory
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

The backend API will be available at http://localhost:8000

### 2. Set Up Frontend

```bash
cd frontend

# Install dependencies
npm install

# Create environment file
touch .env.local

# Add to .env.local:
# NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1

# Start development server
npm run dev
```

The frontend will be available at http://localhost:3000

### 3. Set Up PDF Chatbot Processor (Optional)

The PDF chatbot processor is a standalone component for testing PDF processing capabilities.

```bash
cd Pdf_Chatbot_processor

# Open index.html in a browser
open index.html

# Or use a local server
python3 -m http.server 8080
# Then visit http://localhost:8080
```

## Configuration Details

### Backend Configuration

The backend uses the following key environment variables:

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://documorph:password@localhost:5432/documorph` |
| `REDIS_URL` | Redis connection string | `redis://localhost:6379/0` |
| `OPENAI_API_KEY` | OpenAI API key for AI features | **REQUIRED** |
| `OPENAI_MODEL` | OpenAI model to use | `gpt-4-turbo-preview` |
| `OPENAI_IMAGE_MODEL` | OpenAI image model | `dall-e-3` |
| `UPLOAD_DIR` | Directory for uploaded files | `/tmp/documorph/uploads` |
| `RESULTS_DIR` | Directory for processed results | `/tmp/documorph/results` |
| `MAX_UPLOAD_SIZE` | Maximum upload size in bytes | `52428800` (50MB) |

### Frontend Configuration

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | Backend API URL | `http://localhost:8000/api/v1` |

## Testing the Application

### 1. Test Backend Health

```bash
curl http://localhost:8000/health
```

Expected response:
```json
{"status":"healthy","service":"documorph-backend"}
```

### 2. Test API Documentation

Visit http://localhost:8000/docs to see the interactive API documentation.

### 3. Test File Upload

Using the frontend:
1. Go to http://localhost:3000
2. Click "Start Converting"
3. Upload a PDF file
4. Select an output format (Video, Comic, or Steps)
5. Click "Convert Now"
6. View results and interact with the AI chatbot

### 4. Test API Directly

```bash
# Upload a PDF
curl -X POST "http://localhost:8000/api/v1/files/upload?output_format=steps" \
  -H "Content-Type: multipart/form-data" \
  -F "file=@/path/to/your/file.pdf"

# Response will include job_id, use it for the next steps

# Start conversion
curl -X POST "http://localhost:8000/api/v1/conversions/jobs/1/process"

# Check job status
curl "http://localhost:8000/api/v1/files/jobs/1"

# Get results (once completed)
curl "http://localhost:8000/api/v1/conversions/jobs/1/result"

# Chat with content
curl -X POST "http://localhost:8000/api/v1/conversions/jobs/1/chat?message=What%20is%20this%20about"
```

## Architecture Overview

### Component Integration

```
┌─────────────────┐         ┌──────────────────┐         ┌─────────────────┐
│                 │         │                  │         │                 │
│  Next.js        │◄────────┤  FastAPI         │◄────────┤  PostgreSQL     │
│  Frontend       │  HTTP   │  Backend         │  SQL    │  Database       │
│  (Port 3000)    │         │  (Port 8000)     │         │  (Port 5432)    │
│                 │         │                  │         │                 │
└─────────────────┘         └──────────────────┘         └─────────────────┘
                                     │                            
                                     │ Redis Queue                
                                     ▼                            
                            ┌──────────────────┐         
                            │                  │         
                            │  Redis           │         
                            │  Background Jobs │         
                            │  (Port 6379)     │         
                            │                  │         
                            └──────────────────┘         
                                     │
                                     │ OpenAI API
                                     ▼
                            ┌──────────────────┐
                            │                  │
                            │  OpenAI Services │
                            │  - GPT-4         │
                            │  - DALL-E 3      │
                            │                  │
                            └──────────────────┘
```

### Data Flow

1. **Upload**: User uploads PDF through frontend → Backend saves to storage
2. **Process**: Backend extracts text using PyMuPDF → Sends to OpenAI for processing
3. **Generate**: OpenAI generates steps/comic descriptions/video scripts
4. **Store**: Results saved to database
5. **Display**: Frontend polls for completion → Displays results
6. **Chat**: User asks questions → Backend uses PDF content as context → OpenAI generates answers

## Troubleshooting

### Backend Issues

**Database connection error:**
```bash
# Check PostgreSQL is running
pg_isready -h localhost -p 5432

# Check database exists
psql -h localhost -U documorph -d documorph -c "\dt"
```

**Redis connection error:**
```bash
# Check Redis is running
redis-cli ping
# Should return: PONG
```

**OpenAI API errors:**
- Verify your API key is correct in `.env`
- Check your OpenAI account has credits
- Ensure you have access to GPT-4 (or change `OPENAI_MODEL` to `gpt-3.5-turbo`)

### Frontend Issues

**Cannot connect to backend:**
- Verify backend is running on port 8000
- Check `NEXT_PUBLIC_API_URL` in `.env.local`
- Look for CORS errors in browser console

**Build errors:**
```bash
# Clear cache and reinstall
rm -rf .next node_modules
npm install
npm run dev
```

### Docker Issues

**Ports already in use:**
```bash
# Find and kill processes using the ports
lsof -ti:3000,8000,5432,6379 | xargs kill -9

# Or change ports in docker-compose.yml
```

**Containers not starting:**
```bash
# View logs
docker-compose logs

# Rebuild images
docker-compose build --no-cache
docker-compose up
```

## Production Deployment

### Backend

1. Set up a production PostgreSQL database
2. Configure environment variables for production
3. Use a production WSGI server:
   ```bash
   gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker
   ```
4. Set up Nginx as reverse proxy
5. Enable SSL with Let's Encrypt

### Frontend

```bash
cd frontend
npm run build
npm start
```

Or deploy to Vercel/Netlify with appropriate environment variables.

## Additional Resources

- **Backend API Docs**: http://localhost:8000/docs
- **OpenAI API Docs**: https://platform.openai.com/docs
- **Next.js Docs**: https://nextjs.org/docs
- **FastAPI Docs**: https://fastapi.tiangolo.com

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Review API documentation at `/docs`
3. Check application logs for error details
4. Open an issue on GitHub

## License

MIT License - See LICENSE file for details
