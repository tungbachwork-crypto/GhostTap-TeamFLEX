from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    # API Configuration
    API_V1_STR: str = "/api/v1"
    PROJECT_NAME: str = "GhostTap Fraud Detection"
    DEBUG: bool = True
    
    # CORS Settings
    ALLOWED_ORIGINS: List[str] = ["http://localhost:5173", "http://localhost:3000"]
    
    # Model Configuration
    MODEL_PATH: str = "../model/trained_models/isolation_forest.pkl"
    ANOMALY_THRESHOLD: float = 0.5
    
    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()
