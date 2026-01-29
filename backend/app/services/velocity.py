"""
Velocity Calculation Service
Core business logic for NFC relay attack detection
"""

from math import radians, sin, cos, sqrt, atan2
from datetime import datetime
from typing import Optional, Dict
import uuid

from app.models.transaction import TransactionInput, PredictionResponse, RiskLevel
from app.core.config import settings


class VelocityService:
    """
    Service for calculating velocity between transactions
    and detecting anomalies based on impossible travel speeds.
    """
    
    def __init__(self):
        # In-memory storage for last transactions per card
        # In production, use Redis or database
        self._last_transactions: Dict[str, TransactionInput] = {}
        self.velocity_threshold = settings.VELOCITY_THRESHOLD_KMH
    
    def calculate_distance_km(
        self, 
        lat1: float, 
        lon1: float, 
        lat2: float, 
        lon2: float
    ) -> float:
        """
        Calculate distance between two coordinates using Haversine formula.
        
        Args:
            lat1, lon1: First point coordinates
            lat2, lon2: Second point coordinates
            
        Returns:
            Distance in kilometers
        """
        R = 6371  # Earth's radius in kilometers
        
        lat1_rad = radians(lat1)
        lat2_rad = radians(lat2)
        delta_lat = radians(lat2 - lat1)
        delta_lon = radians(lon2 - lon1)
        
        a = sin(delta_lat / 2) ** 2 + \
            cos(lat1_rad) * cos(lat2_rad) * sin(delta_lon / 2) ** 2
        c = 2 * atan2(sqrt(a), sqrt(1 - a))
        
        return R * c
    
    def calculate_velocity(
        self,
        distance_km: float,
        time_delta_seconds: float
    ) -> float:
        """
        Calculate velocity in km/h.
        
        Args:
            distance_km: Distance traveled in kilometers
            time_delta_seconds: Time difference in seconds
            
        Returns:
            Velocity in km/h
        """
        if time_delta_seconds <= 0:
            return float('inf')  # Simultaneous transactions = impossible
        
        hours = time_delta_seconds / 3600
        return distance_km / hours
    
    def classify_risk(self, velocity_kmh: float) -> RiskLevel:
        """
        Classify risk level based on velocity.
        
        Thresholds:
        - < 120 km/h: Low (normal driving)
        - 120-500 km/h: Medium (fast travel, e.g., train/plane)
        - 500-1000 km/h: High (suspicious)
        - > 1000 km/h: Critical (impossible, likely relay attack)
        """
        if velocity_kmh < 120:
            return RiskLevel.LOW
        elif velocity_kmh < 500:
            return RiskLevel.MEDIUM
        elif velocity_kmh < 1000:
            return RiskLevel.HIGH
        else:
            return RiskLevel.CRITICAL
    
    def analyze_transaction(
        self, 
        transaction: TransactionInput
    ) -> PredictionResponse:
        """
        Analyze a transaction for potential NFC relay attack.
        
        Args:
            transaction: The transaction to analyze
            
        Returns:
            PredictionResponse with anomaly detection results
        """
        transaction_id = f"TXN_{datetime.utcnow().strftime('%Y%m%d')}_{uuid.uuid4().hex[:8].upper()}"
        
        # Get previous transaction for this card
        prev_tx = self._last_transactions.get(transaction.card_id)
        
        # Store current transaction as latest
        self._last_transactions[transaction.card_id] = transaction
        
        # First transaction for this card - no comparison possible
        if prev_tx is None:
            return PredictionResponse(
                transaction_id=transaction_id,
                is_anomaly=False,
                risk_level=RiskLevel.LOW,
                velocity_kmh=None,
                distance_km=None,
                time_delta_seconds=None,
                confidence_score=0.5,
                message="First transaction for this card. Baseline established."
            )
        
        # Calculate metrics
        distance_km = self.calculate_distance_km(
            prev_tx.latitude, prev_tx.longitude,
            transaction.latitude, transaction.longitude
        )
        
        time_delta = (transaction.timestamp - prev_tx.timestamp).total_seconds()
        velocity_kmh = self.calculate_velocity(distance_km, time_delta)
        
        # Classify risk
        risk_level = self.classify_risk(velocity_kmh)
        is_anomaly = risk_level in [RiskLevel.HIGH, RiskLevel.CRITICAL]
        
        # Generate message
        if is_anomaly:
            message = f"⚠️ ALERT: Velocity of {velocity_kmh:.1f} km/h exceeds safe threshold. Potential NFC relay attack detected."
        else:
            message = f"✓ Transaction appears normal. Velocity: {velocity_kmh:.1f} km/h"
        
        # Calculate confidence based on how extreme the velocity is
        if velocity_kmh > 1000:
            confidence = 0.95
        elif velocity_kmh > 500:
            confidence = 0.80
        elif velocity_kmh > 120:
            confidence = 0.60
        else:
            confidence = 0.90
        
        return PredictionResponse(
            transaction_id=transaction_id,
            is_anomaly=is_anomaly,
            risk_level=risk_level,
            velocity_kmh=round(velocity_kmh, 2),
            distance_km=round(distance_km, 2),
            time_delta_seconds=round(time_delta, 2),
            confidence_score=confidence,
            message=message
        )
