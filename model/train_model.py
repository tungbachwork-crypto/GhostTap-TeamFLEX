"""
Isolation Forest Model Training Script
GhostTap - NFC Relay Attack Detection

This script trains an Isolation Forest model to detect anomalous
transactions based on velocity patterns.
"""

import pandas as pd
import numpy as np
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
import joblib
from pathlib import Path
from datetime import datetime
import json


class VelocityFeatureGenerator:
    """
    Generate velocity-based features for anomaly detection.
    """
    
    EARTH_RADIUS_KM = 6371
    
    def __init__(self):
        self.scaler = StandardScaler()
    
    @staticmethod
    def haversine_distance(lat1, lon1, lat2, lon2):
        """Calculate distance between two coordinates in kilometers."""
        lat1, lon1, lat2, lon2 = map(np.radians, [lat1, lon1, lat2, lon2])
        
        dlat = lat2 - lat1
        dlon = lon2 - lon1
        
        a = np.sin(dlat / 2) ** 2 + np.cos(lat1) * np.cos(lat2) * np.sin(dlon / 2) ** 2
        c = 2 * np.arcsin(np.sqrt(a))
        
        return VelocityFeatureGenerator.EARTH_RADIUS_KM * c
    
    def generate_features(self, df: pd.DataFrame) -> pd.DataFrame:
        """
        Generate velocity-based features from transaction data.
        
        Expected columns: card_id, latitude, longitude, timestamp, amount
        """
        df = df.copy()
        df['timestamp'] = pd.to_datetime(df['timestamp'])
        df = df.sort_values(['card_id', 'timestamp'])
        
        # Calculate time delta (in hours) from previous transaction
        df['prev_timestamp'] = df.groupby('card_id')['timestamp'].shift(1)
        df['time_delta_hours'] = (
            df['timestamp'] - df['prev_timestamp']
        ).dt.total_seconds() / 3600
        
        # Calculate distance from previous transaction
        df['prev_lat'] = df.groupby('card_id')['latitude'].shift(1)
        df['prev_lon'] = df.groupby('card_id')['longitude'].shift(1)
        
        df['distance_km'] = self.haversine_distance(
            df['prev_lat'], df['prev_lon'],
            df['latitude'], df['longitude']
        )
        
        # Calculate velocity (km/h)
        df['velocity_kmh'] = df['distance_km'] / df['time_delta_hours']
        df['velocity_kmh'] = df['velocity_kmh'].replace([np.inf, -np.inf], np.nan)
        
        # Additional features
        df['amount_zscore'] = (df['amount'] - df['amount'].mean()) / df['amount'].std()
        
        # Remove first transaction per card (no previous reference)
        df = df.dropna(subset=['velocity_kmh'])
        
        return df
    
    def prepare_features(self, df: pd.DataFrame, fit_scaler: bool = True):
        """
        Prepare feature matrix for model training/prediction.
        """
        feature_cols = ['velocity_kmh', 'distance_km', 'time_delta_hours', 'amount']
        X = df[feature_cols].values
        
        # Handle any remaining NaN values
        X = np.nan_to_num(X, nan=0, posinf=1e6, neginf=0)
        
        if fit_scaler:
            X = self.scaler.fit_transform(X)
        else:
            X = self.scaler.transform(X)
        
        return X, feature_cols


def train_model(
    data_path: str = None,
    contamination: float = 0.05,
    n_estimators: int = 100,
    output_dir: str = None
):
    """
    Train the Isolation Forest model.
    
    Args:
        data_path: Path to training CSV data
        contamination: Expected proportion of anomalies
        n_estimators: Number of trees in the forest
        output_dir: Directory to save the trained model
    """
    print("=" * 50)
    print("GhostTap - Isolation Forest Training")
    print("=" * 50)
    
    # Use default paths if not specified
    script_dir = Path(__file__).parent
    if output_dir is None:
        output_dir = script_dir
    
    # Load data
    if data_path is None:
        print("\nNo data provided. Generating synthetic data for demonstration...")
        df = generate_synthetic_data()
    else:
        print(f"\nLoading data from: {data_path}")
        df = pd.read_csv(data_path)
    
    print(f"Loaded {len(df)} transactions")
    
    # Feature generation
    print("\nGenerating velocity features...")
    feature_gen = VelocityFeatureGenerator()
    df_features = feature_gen.generate_features(df)
    print(f"Generated features for {len(df_features)} transactions")
    
    # Prepare features
    X, feature_cols = feature_gen.prepare_features(df_features, fit_scaler=True)
    print(f"Feature matrix shape: {X.shape}")
    
    # Train model
    print(f"\nTraining Isolation Forest...")
    print(f"  - n_estimators: {n_estimators}")
    print(f"  - contamination: {contamination}")
    
    model = IsolationForest(
        n_estimators=n_estimators,
        contamination=contamination,
        random_state=42,
        n_jobs=-1
    )
    model.fit(X)
    
    # Evaluate on training data
    predictions = model.predict(X)
    anomaly_count = (predictions == -1).sum()
    print(f"\nTraining Results:")
    print(f"  - Total samples: {len(predictions)}")
    print(f"  - Anomalies detected: {anomaly_count}")
    print(f"  - Anomaly rate: {anomaly_count / len(predictions) * 100:.2f}%")
    
    # Save model and artifacts
    output_path = Path(output_dir)
    
    model_path = output_path / "isolation_forest.pkl"
    scaler_path = output_path / "scaler.pkl"
    metadata_path = output_path / "model_metadata.json"
    
    joblib.dump(model, model_path)
    joblib.dump(feature_gen.scaler, scaler_path)
    
    metadata = {
        "model_type": "IsolationForest",
        "n_estimators": n_estimators,
        "contamination": contamination,
        "feature_columns": feature_cols,
        "training_samples": len(X),
        "training_date": datetime.now().isoformat(),
        "version": "1.0.0"
    }
    
    with open(metadata_path, 'w') as f:
        json.dump(metadata, f, indent=2)
    
    print(f"\nModel saved to: {model_path}")
    print(f"Scaler saved to: {scaler_path}")
    print(f"Metadata saved to: {metadata_path}")
    
    return model, feature_gen


def generate_synthetic_data(n_samples: int = 10000):
    """
    Generate synthetic transaction data for testing.
    """
    np.random.seed(42)
    
    # Generate card IDs
    n_cards = 100
    card_ids = [f"CARD_{i:03d}" for i in range(n_cards)]
    
    data = []
    
    for card_id in card_ids:
        # Generate 50-150 transactions per card
        n_tx = np.random.randint(50, 150)
        
        # Starting location (random city)
        base_lat = np.random.uniform(13, 40)
        base_lon = np.random.uniform(100, 140)
        
        # Starting time
        start_time = pd.Timestamp('2026-01-01')
        
        for i in range(n_tx):
            # Normal transaction: small movement, reasonable time gap
            if np.random.random() > 0.02:  # 98% normal
                lat = base_lat + np.random.normal(0, 0.01)
                lon = base_lon + np.random.normal(0, 0.01)
                time_gap = np.random.exponential(2)  # hours
            else:  # 2% anomalies: impossible velocity
                # Large jump in location, short time
                lat = base_lat + np.random.uniform(-10, 10)
                lon = base_lon + np.random.uniform(-10, 10)
                time_gap = np.random.uniform(0.01, 0.1)  # Very short time
            
            timestamp = start_time + pd.Timedelta(hours=time_gap * (i + 1))
            amount = np.random.exponential(500)
            
            data.append({
                'card_id': card_id,
                'latitude': lat,
                'longitude': lon,
                'timestamp': timestamp,
                'amount': round(amount, 2)
            })
            
            base_lat, base_lon = lat, lon
    
    return pd.DataFrame(data)


if __name__ == "__main__":
    import argparse
    
    parser = argparse.ArgumentParser(description="Train GhostTap Isolation Forest model")
    parser.add_argument('--data', type=str, help='Path to training CSV data')
    parser.add_argument('--contamination', type=float, default=0.05, 
                        help='Expected anomaly proportion')
    parser.add_argument('--estimators', type=int, default=100,
                        help='Number of trees')
    parser.add_argument('--output', type=str, help='Output directory')
    
    args = parser.parse_args()
    
    train_model(
        data_path=args.data,
        contamination=args.contamination,
        n_estimators=args.estimators,
        output_dir=args.output
    )
