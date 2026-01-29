"""
Prediction API Endpoints
NFC Transaction Anomaly Detection
"""

from fastapi import APIRouter, HTTPException
from typing import List
from app.models.transaction import TransactionInput, PredictionResponse
from app.services.velocity import VelocityService

router = APIRouter()
velocity_service = VelocityService()


@router.post("/predict", response_model=PredictionResponse)
async def predict_anomaly(transaction: TransactionInput):
    """
    Analyze a single transaction for NFC relay attack indicators.
    
    Uses velocity analysis to detect physically impossible transaction patterns.
    
    - **card_id**: Unique identifier for the card
    - **latitude**: Transaction location latitude
    - **longitude**: Transaction location longitude
    - **timestamp**: Transaction timestamp (ISO format)
    - **amount**: Transaction amount
    """
    try:
        result = velocity_service.analyze_transaction(transaction)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/predict/batch", response_model=List[PredictionResponse])
async def predict_batch(transactions: List[TransactionInput]):
    """
    Analyze multiple transactions for anomaly detection.
    
    Useful for CSV batch processing.
    """
    try:
        results = [
            velocity_service.analyze_transaction(tx) 
            for tx in transactions
        ]
        return results
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/predict/stats")
async def get_prediction_stats():
    """
    Get prediction statistics and model information.
    """
    return {
        "model": "Isolation Forest",
        "version": "1.0.0",
        "total_predictions": 0,  # TODO: Implement counter
        "anomalies_detected": 0,
        "velocity_threshold_kmh": 500  # Human travel speed limit
    }
