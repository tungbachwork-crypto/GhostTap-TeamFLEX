"""
Model Inference Script
GhostTap - NFC Relay Attack Detection

Load trained model and make predictions on new transactions.
"""

import pandas as pd
import numpy as np
import joblib
from pathlib import Path
import json
from typing import Union, Dict, List


class GhostTapPredictor:
    """
    Predictor class for NFC relay attack detection.
    """
    
    EARTH_RADIUS_KM = 6371
    
    def __init__(self, model_dir: str = None):
        """
        Initialize predictor with trained model.
        
        Args:
            model_dir: Directory containing model artifacts
        """
        if model_dir is None:
            model_dir = Path(__file__).parent
        else:
            model_dir = Path(model_dir)
        
        self.model_path = model_dir / "isolation_forest.pkl"
        self.scaler_path = model_dir / "scaler.pkl"
        self.metadata_path = model_dir / "model_metadata.json"
        
        self.model = None
        self.scaler = None
        self.metadata = None
        self.last_transactions = {}  # Store last transaction per card
        
        self._load_model()
    
    def _load_model(self):
        """Load model artifacts."""
        if self.model_path.exists():
            self.model = joblib.load(self.model_path)
            print(f"Model loaded from {self.model_path}")
        else:
            print(f"Warning: Model not found at {self.model_path}")
            print("Run train_model.py first to create the model.")
        
        if self.scaler_path.exists():
            self.scaler = joblib.load(self.scaler_path)
        
        if self.metadata_path.exists():
            with open(self.metadata_path, 'r') as f:
                self.metadata = json.load(f)
    
    @staticmethod
    def haversine_distance(lat1, lon1, lat2, lon2) -> float:
        """Calculate distance between two coordinates in kilometers."""
        lat1, lon1, lat2, lon2 = map(np.radians, [lat1, lon1, lat2, lon2])
        
        dlat = lat2 - lat1
        dlon = lon2 - lon1
        
        a = np.sin(dlat / 2) ** 2 + np.cos(lat1) * np.cos(lat2) * np.sin(dlon / 2) ** 2
        c = 2 * np.arcsin(np.sqrt(a))
        
        return GhostTapPredictor.EARTH_RADIUS_KM * c
    
    def classify_risk(self, velocity_kmh: float) -> str:
        """
        Classify risk level based on velocity.
        """
        if velocity_kmh < 120:
            return "low"
        elif velocity_kmh < 500:
            return "medium"
        elif velocity_kmh < 1000:
            return "high"
        else:
            return "critical"
    
    def predict(
        self, 
        card_id: str,
        latitude: float,
        longitude: float,
        timestamp: str,
        amount: float
    ) -> Dict:
        """
        Predict if a transaction is anomalous.
        
        Args:
            card_id: Card identifier
            latitude: Transaction latitude
            longitude: Transaction longitude
            timestamp: Transaction timestamp (ISO format)
            amount: Transaction amount
            
        Returns:
            Prediction result dictionary
        """
        import uuid
        from datetime import datetime
        
        transaction_id = f"TXN_{datetime.now().strftime('%Y%m%d')}_{uuid.uuid4().hex[:8].upper()}"
        timestamp = pd.Timestamp(timestamp)
        
        # Get previous transaction for this card
        prev_tx = self.last_transactions.get(card_id)
        
        # Store current transaction
        self.last_transactions[card_id] = {
            'latitude': latitude,
            'longitude': longitude,
            'timestamp': timestamp,
            'amount': amount
        }
        
        # First transaction for this card
        if prev_tx is None:
            return {
                'transaction_id': transaction_id,
                'is_anomaly': False,
                'risk_level': 'low',
                'velocity_kmh': None,
                'distance_km': None,
                'time_delta_seconds': None,
                'confidence_score': 0.5,
                'message': 'First transaction for this card. Baseline established.'
            }
        
        # Calculate velocity
        distance_km = self.haversine_distance(
            prev_tx['latitude'], prev_tx['longitude'],
            latitude, longitude
        )
        
        time_delta_seconds = (timestamp - prev_tx['timestamp']).total_seconds()
        
        if time_delta_seconds <= 0:
            velocity_kmh = float('inf')
        else:
            velocity_kmh = distance_km / (time_delta_seconds / 3600)
        
        # Classify risk
        risk_level = self.classify_risk(velocity_kmh)
        
        # Use model if available, otherwise use threshold-based detection
        if self.model is not None and self.scaler is not None:
            features = np.array([[velocity_kmh, distance_km, time_delta_seconds / 3600, amount]])
            features = np.nan_to_num(features, nan=0, posinf=1e6, neginf=0)
            features_scaled = self.scaler.transform(features)
            
            prediction = self.model.predict(features_scaled)[0]
            score = self.model.decision_function(features_scaled)[0]
            
            is_anomaly = prediction == -1
            confidence_score = 1 / (1 + np.exp(score))  # Sigmoid transformation
        else:
            # Fallback to threshold-based detection
            is_anomaly = risk_level in ['high', 'critical']
            confidence_score = 0.95 if risk_level == 'critical' else 0.8 if risk_level == 'high' else 0.9
        
        # Generate message
        if is_anomaly:
            message = f"⚠️ ALERT: Velocity of {velocity_kmh:.1f} km/h detected. Potential NFC relay attack."
        else:
            message = f"✓ Transaction appears normal. Velocity: {velocity_kmh:.1f} km/h"
        
        return {
            'transaction_id': transaction_id,
            'is_anomaly': is_anomaly,
            'risk_level': risk_level,
            'velocity_kmh': round(velocity_kmh, 2) if velocity_kmh != float('inf') else None,
            'distance_km': round(distance_km, 2),
            'time_delta_seconds': round(time_delta_seconds, 2),
            'confidence_score': round(confidence_score, 3),
            'message': message
        }
    
    def predict_batch(self, transactions: List[Dict]) -> List[Dict]:
        """
        Predict on multiple transactions.
        """
        results = []
        for tx in transactions:
            result = self.predict(
                card_id=tx['card_id'],
                latitude=tx['latitude'],
                longitude=tx['longitude'],
                timestamp=tx['timestamp'],
                amount=tx['amount']
            )
            results.append(result)
        return results


def main():
    """Example usage of the predictor."""
    predictor = GhostTapPredictor()
    
    # Example transactions
    transactions = [
        {
            'card_id': 'CARD_001',
            'latitude': 13.7563,
            'longitude': 100.5018,
            'timestamp': '2026-01-29T08:00:00Z',
            'amount': 1500
        },
        {
            'card_id': 'CARD_001',
            'latitude': 13.76,
            'longitude': 100.51,
            'timestamp': '2026-01-29T08:30:00Z',
            'amount': 800
        },
        {
            'card_id': 'CARD_001',
            'latitude': 1.3521,  # Singapore!
            'longitude': 103.8198,
            'timestamp': '2026-01-29T08:35:00Z',  # Only 5 minutes later
            'amount': 5000
        }
    ]
    
    print("=" * 50)
    print("GhostTap Prediction Demo")
    print("=" * 50)
    
    for tx in transactions:
        result = predictor.predict(**tx)
        print(f"\nCard: {tx['card_id']}")
        print(f"  Anomaly: {result['is_anomaly']}")
        print(f"  Risk: {result['risk_level']}")
        print(f"  Velocity: {result['velocity_kmh']} km/h")
        print(f"  Message: {result['message']}")


if __name__ == "__main__":
    main()
