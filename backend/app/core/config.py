"""
Application Configuration
Environment-based settings management
"""

from pydantic_settings import BaseSettings
from typing import List
import os


class Settings(BaseSettings):
    """
    Application settings loaded from environment variables.
    """
    
    # API Settings
    API_V1_PREFIX: str = "/api/v1"
    PROJECT_NAME: str = "GhostTap"
    DEBUG: bool = True
    
    # CORS Settings
    ALLOWED_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ]
    
    # Model Settings
    MODEL_PATH: str = "../model/isolation_forest.pkl"
    VELOCITY_THRESHOLD_KMH: float = 500.0  # Max reasonable human travel speed
    
    # Database (Future)
    DATABASE_URL: str = ""
    
    class Config:
        env_file = ".env"
        case_sensitive = True


# Global settings instance
settings = Settings()
