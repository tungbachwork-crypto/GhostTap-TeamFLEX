"""
Health Check API Endpoints
"""

from fastapi import APIRouter
from datetime import datetime

router = APIRouter()


@router.get("/health")
async def health_check():
    """
    Health check endpoint for monitoring and load balancers.
    Returns system status and timestamp.
    """
    return {
        "status": "healthy",
        "service": "ghosttap-api",
        "timestamp": datetime.utcnow().isoformat(),
        "version": "1.0.0"
    }


@router.get("/health/ready")
async def readiness_check():
    """
    Readiness probe - checks if the service is ready to accept traffic.
    """
    # TODO: Add database/model connectivity checks
    return {
        "ready": True,
        "checks": {
            "database": "not_configured",
            "model": "not_loaded"
        }
    }
