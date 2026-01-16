#!/bin/bash

# DocuMorph - Quick Start Script
# This script helps you start the application quickly

set -e

echo "🚀 DocuMorph Quick Start"
echo "======================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check prerequisites
echo "📋 Checking prerequisites..."

if ! command_exists node; then
    echo -e "${RED}❌ Node.js is not installed. Please install Node.js 18+${NC}"
    exit 1
fi

if ! command_exists python3; then
    echo -e "${RED}❌ Python is not installed. Please install Python 3.11+${NC}"
    exit 1
fi

if ! command_exists docker-compose; then
    echo -e "${YELLOW}⚠️  Docker Compose not found. You'll need to start PostgreSQL and Redis manually.${NC}"
    USE_DOCKER=false
else
    USE_DOCKER=true
fi

echo -e "${GREEN}✅ Prerequisites check passed${NC}"
echo ""

# Check environment files
echo "🔧 Checking environment configuration..."

if [ ! -f "backend/.env" ]; then
    echo -e "${YELLOW}⚠️  Backend .env file not found. Creating from example...${NC}"
    cp backend/.env.example backend/.env 2>/dev/null || cp backend/.env backend/.env
    echo -e "${RED}⚠️  IMPORTANT: Please add your OpenAI API key to backend/.env${NC}"
    echo -e "${RED}   Edit the file and set: OPENAI_API_KEY=your-key-here${NC}"
fi

if [ ! -f "frontend/.env.local" ]; then
    echo -e "${YELLOW}⚠️  Frontend .env.local file not found. Creating...${NC}"
    echo "NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1" > frontend/.env.local
fi

echo -e "${GREEN}✅ Environment files ready${NC}"
echo ""

# Ask user for startup method
echo "Choose startup method:"
echo "  1) Docker Compose (recommended - starts everything)"
echo "  2) Manual (you manage PostgreSQL and Redis)"
echo ""
read -p "Enter choice [1-2]: " choice

case $choice in
    1)
        if [ "$USE_DOCKER" = false ]; then
            echo -e "${RED}❌ Docker Compose is not available. Please install Docker or choose manual startup.${NC}"
            exit 1
        fi
        
        echo ""
        echo "🐳 Starting services with Docker Compose..."
        docker-compose up -d
        
        echo ""
        echo -e "${GREEN}✅ All services started!${NC}"
        echo ""
        echo "📍 Service URLs:"
        echo "   Frontend:  http://localhost:3000"
        echo "   Backend:   http://localhost:8000"
        echo "   API Docs:  http://localhost:8000/docs"
        echo ""
        echo "📊 View logs:"
        echo "   docker-compose logs -f"
        echo ""
        echo "🛑 Stop services:"
        echo "   docker-compose down"
        ;;
        
    2)
        echo ""
        echo "🔧 Manual startup selected"
        echo ""
        
        # Check if PostgreSQL is running
        if ! command_exists pg_isready || ! pg_isready -h localhost -p 5432 &> /dev/null; then
            echo -e "${RED}❌ PostgreSQL is not running. Please start it first.${NC}"
            echo "   macOS: brew services start postgresql@15"
            echo "   Linux: sudo systemctl start postgresql"
            exit 1
        fi
        
        # Check if Redis is running
        if ! command_exists redis-cli || ! redis-cli ping &> /dev/null; then
            echo -e "${RED}❌ Redis is not running. Please start it first.${NC}"
            echo "   macOS: brew services start redis"
            echo "   Linux: sudo systemctl start redis-server"
            exit 1
        fi
        
        echo -e "${GREEN}✅ PostgreSQL and Redis are running${NC}"
        echo ""
        
        # Install backend dependencies
        echo "📦 Installing backend dependencies..."
        cd backend
        if [ ! -d "venv" ]; then
            python3 -m venv venv
        fi
        source venv/bin/activate
        pip install -q -r requirements.txt
        cd ..
        echo -e "${GREEN}✅ Backend dependencies installed${NC}"
        echo ""
        
        # Install frontend dependencies
        echo "📦 Installing frontend dependencies..."
        cd frontend
        if [ ! -d "node_modules" ]; then
            npm install
        fi
        cd ..
        echo -e "${GREEN}✅ Frontend dependencies installed${NC}"
        echo ""
        
        # Start services in background
        echo "🚀 Starting backend..."
        cd backend
        source venv/bin/activate
        uvicorn app.main:app --host 0.0.0.0 --port 8000 > ../backend.log 2>&1 &
        BACKEND_PID=$!
        cd ..
        
        echo "🚀 Starting frontend..."
        cd frontend
        npm run dev > ../frontend.log 2>&1 &
        FRONTEND_PID=$!
        cd ..
        
        # Save PIDs for later cleanup
        echo $BACKEND_PID > .backend.pid
        echo $FRONTEND_PID > .frontend.pid
        
        echo ""
        echo -e "${GREEN}✅ Services started!${NC}"
        echo ""
        echo "📍 Service URLs:"
        echo "   Frontend:  http://localhost:3000"
        echo "   Backend:   http://localhost:8000"
        echo "   API Docs:  http://localhost:8000/docs"
        echo ""
        echo "📊 View logs:"
        echo "   Backend:  tail -f backend.log"
        echo "   Frontend: tail -f frontend.log"
        echo ""
        echo "🛑 Stop services:"
        echo "   ./stop.sh"
        
        # Create stop script
        cat > stop.sh << 'EOF'
#!/bin/bash
if [ -f .backend.pid ]; then
    kill $(cat .backend.pid) 2>/dev/null
    rm .backend.pid
fi
if [ -f .frontend.pid ]; then
    kill $(cat .frontend.pid) 2>/dev/null
    rm .frontend.pid
fi
echo "Services stopped"
EOF
        chmod +x stop.sh
        ;;
        
    *)
        echo -e "${RED}Invalid choice. Exiting.${NC}"
        exit 1
        ;;
esac

echo ""
echo "================================================"
echo -e "${GREEN}🎉 DocuMorph is ready!${NC}"
echo "================================================"
echo ""
echo "⚠️  IMPORTANT: Make sure to add your OpenAI API key to backend/.env"
echo "    Edit backend/.env and set: OPENAI_API_KEY=your-key-here"
echo ""
echo "📚 For more information, see SETUP.md"
echo ""
