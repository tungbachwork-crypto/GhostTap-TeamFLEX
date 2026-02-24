import pandas as pd
import numpy as np
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler
import joblib
import os


# TODO: Implement Isolation Forest training script
# TODO: Load and preprocess training data
# TODO: Train model and save to trained_models/

def load_training_data(data_path: str) -> pd.DataFrame:
    """
    Load training data from CSV
    
    TODO: Implement data loading:
    - Read CSV file with transaction data
    - Handle missing values
    - Parse datetime columns
    - Return cleaned DataFrame
    """
    pass


def preprocess_features(df: pd.DataFrame) -> pd.DataFrame:
    """
    Extract and engineer features for training
    
    TODO: Implement feature engineering:
    - Extract time-based features (hour, day_of_week, etc.)
    - Calculate transaction velocity features
    - Encode categorical variables
    - Create location-based features
    - Normalize numerical features
    """
    pass


def train_isolation_forest(X: pd.DataFrame, contamination: float = 0.1):
    """
    Train Isolation Forest model
    
    TODO: Implement model training:
    - Initialize IsolationForest with parameters
    - Fit model on training data
    - Evaluate model performance
    - Return trained model and scaler
    
    Args:
        X: Feature DataFrame
        contamination: Expected proportion of outliers (fraud)
    """
    # TODO: Create IsolationForest instance
    # model = IsolationForest(
    #     contamination=contamination,
    #     random_state=42,
    #     n_estimators=100,
    #     max_samples='auto'
    # )
    
    # TODO: Fit model
    # model.fit(X)
    
    # TODO: Create and fit scaler
    # scaler = StandardScaler()
    # scaler.fit(X)
    
    pass


def save_model(model, scaler, output_dir: str = "trained_models"):
    """
    Save trained model and scaler
    
    TODO: Implement model saving:
    - Create output directory if not exists
    - Save model using joblib
    - Save scaler using joblib
    - Save feature names and metadata
    """
    pass


def main():
    """
    Main training pipeline
    
    TODO: Implement complete training pipeline:
    1. Load training data from ../data/raw/
    2. Preprocess and engineer features
    3. Train Isolation Forest model
    4. Evaluate model performance
    5. Save model and artifacts
    """
    print("Starting model training...")
    
    # TODO: Set paths
    # data_path = "../data/raw/transactions.csv"
    # output_dir = "trained_models"
    
    # TODO: Load data
    # df = load_training_data(data_path)
    
    # TODO: Preprocess
    # X = preprocess_features(df)
    
    # TODO: Train
    # model, scaler = train_isolation_forest(X)
    
    # TODO: Save
    # save_model(model, scaler, output_dir)
    
    print("Training complete! (TODO: Actually implement this)")


if __name__ == "__main__":
    main()
