"""
Pydantic Models for Transaction Data
"""

from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from enum import Enum


class RiskLevel(str, Enum):
    """Risk classification levels"""
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"


class TransactionInput(BaseModel):
    """
    Input model for transaction analysis.
    """
    card_id: str = Field(..., description="Unique card identifier")
    latitude: float = Field(..., ge=-90, le=90, description="Transaction latitude")
    longitude: float = Field(..., ge=-180, le=180, description="Transaction longitude")
    timestamp: datetime = Field(..., description="Transaction timestamp")
    amount: float = Field(..., gt=0, description="Transaction amount")
    merchant_id: Optional[str] = Field(None, description="Merchant identifier")
    merchant_category: Optional[str] = Field(None, description="Merchant category code")
    
    class Config:
        json_schema_extra = {
            "example": {
                "card_id": "CARD_001",
                "latitude": 13.7563,
                "longitude": 100.5018,
                "timestamp": "2026-01-29T08:00:00Z",
                "amount": 1500.00,
                "merchant_id": "MERCH_001",
                "merchant_category": "retail"
            }
        }


class PredictionResponse(BaseModel):
    """
    Response model for anomaly prediction.
    """
    transaction_id: str = Field(..., description="Generated transaction ID")
    is_anomaly: bool = Field(..., description="Whether transaction is flagged as anomaly")
    risk_level: RiskLevel = Field(..., description="Risk classification")
    velocity_kmh: Optional[float] = Field(None, description="Calculated velocity in km/h")
    distance_km: Optional[float] = Field(None, description="Distance from previous transaction")
    time_delta_seconds: Optional[float] = Field(None, description="Time since previous transaction")
    confidence_score: float = Field(..., ge=0, le=1, description="Model confidence score")
    message: str = Field(..., description="Human-readable explanation")
    
    class Config:
        json_schema_extra = {
            "example": {
                "transaction_id": "TXN_20260129_001",
                "is_anomaly": True,
                "risk_level": "critical",
                "velocity_kmh": 8500.0,
                "distance_km": 850.0,
                "time_delta_seconds": 360,
                "confidence_score": 0.95,
                "message": "ALERT: Impossible velocity detected. Potential NFC relay attack."
            }
        }
