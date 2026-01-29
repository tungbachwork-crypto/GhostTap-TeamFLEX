"""
GhostTap Backend - FastAPI Entry Point
NFC Relay Attack Detection System
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import health, predict
from app.core.config import settings

# Initialize FastAPI app
app = FastAPI(
    title="GhostTap API",
    description="NFC Relay Attack Detection System - Velocity-based fraud detection",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS Middleware - Allow frontend connections
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount API Routes
app.include_router(health.router, tags=["Health"])
app.include_router(predict.router, prefix="/api/v1", tags=["Prediction"])


@app.get("/")
async def root():
    """Root endpoint - API information"""
    return {
        "name": "GhostTap API",
        "version": "1.0.0",
        "status": "operational",
        "docs": "/docs"
    }
