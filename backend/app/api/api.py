"""
Main API router that includes all endpoint routers
"""
from fastapi import APIRouter

from app.api.endpoints import health
from app.api.endpoints import files_simple as files
from app.api.endpoints import conversions_simple as conversions

api_router = APIRouter()

# Include all endpoint routers
api_router.include_router(health.router, prefix="/health", tags=["health"])
api_router.include_router(files.router, prefix="/files", tags=["files"])
api_router.include_router(conversions.router, prefix="/conversions", tags=["conversions"])
