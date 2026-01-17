#!/bin/bash

# Setup script for audiobook and comic improvements
# Run this after pulling the latest changes

set -e  # Exit on error

echo "======================================"
echo "Setting up Audiobook & Comic Improvements"
echo "======================================"
echo ""

# Check if we're in the right directory
if [ ! -f "backend/requirements.txt" ]; then
    echo "❌ Error: Please run this script from the project root directory"
    exit 1
fi

# 1. Install Python dependencies
echo "📦 Installing Python dependencies..."
cd backend
pip install -r requirements.txt
cd ..
echo "✅ Dependencies installed"
echo ""

# 2. Check for API keys
echo "🔑 Checking API keys configuration..."

if [ ! -f "backend/.env" ]; then
    echo "❌ Error: backend/.env file not found"
    echo "Please create backend/.env with your API keys"
    exit 1
fi

# Check for OpenAI key
if ! grep -q "OPENAI_API_KEY=sk-" backend/.env; then
    echo "⚠️  Warning: OPENAI_API_KEY not configured in backend/.env"
    echo "Please add your OpenAI API key"
fi

# Check for ElevenLabs key
if ! grep -q "ELEVENLABS_API_KEY=.*[a-zA-Z0-9]" backend/.env | grep -v "your-elevenlabs-api-key-here"; then
    echo "⚠️  Warning: ELEVENLABS_API_KEY not configured in backend/.env"
    echo "Get your API key from: https://elevenlabs.io/"
    echo "Add it to backend/.env as: ELEVENLABS_API_KEY=your-key-here"
fi

echo ""

# 3. Create necessary directories
echo "📁 Creating output directories..."
mkdir -p /tmp/documorph/uploads
mkdir -p /tmp/documorph/results/audiobooks
mkdir -p /tmp/documorph/results/comics
echo "✅ Directories created"
echo ""

# 4. Database migration
echo "🗄️  Database migration..."
echo "Please run the following SQL migration manually:"
echo ""
echo "  psql -d documorph -f backend/add_audiobook_support.sql"
echo ""
echo "Or let SQLAlchemy create the tables automatically when you start the backend."
echo ""

# 5. Summary
echo "======================================"
echo "✅ Setup Complete!"
echo "======================================"
echo ""
echo "Next steps:"
echo ""
echo "1. Configure API keys in backend/.env:"
echo "   - OPENAI_API_KEY (required)"
echo "   - ELEVENLABS_API_KEY (required for audiobooks)"
echo ""
echo "2. Run database migration (if needed):"
echo "   psql -d documorph -f backend/add_audiobook_support.sql"
echo ""
echo "3. Start the backend:"
echo "   cd backend && uvicorn app.main:app --reload"
echo ""
echo "4. Start the frontend (in another terminal):"
echo "   cd frontend && npm run dev"
echo ""
echo "5. Test audiobook generation:"
echo "   - Upload a PDF with format='audiobook'"
echo "   - Check the results with audio file"
echo ""
echo "6. Test improved comic generation:"
echo "   - Upload a PDF with format='comic'"
echo "   - See AI-generated images in the results"
echo ""
echo "📚 Read AUDIOBOOK_AND_COMIC_IMPROVEMENTS.md for detailed documentation"
echo ""
