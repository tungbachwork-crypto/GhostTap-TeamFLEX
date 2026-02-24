from pydantic import BaseModel
from typing import Optional
from datetime import datetime


# TODO: Define Transaction model with all required fields
# TODO: Add validation for transaction amounts, locations, etc.
# TODO: Include fields for velocity calculation (timestamp, user_id, amount, location)

class Transaction(BaseModel):
    """
    Transaction data model for fraud detection
    
    TODO: Implement fields:
    - transaction_id: str
    - user_id: str
    - amount: float
    - timestamp: datetime
    - location: dict (lat, lon)
    - merchant_id: str
    - card_last_four: str
    - transaction_type: str
    """
    pass


class TransactionResponse(BaseModel):
    """
    Response model for prediction results
    
    TODO: Implement fields:
    - transaction_id: str
    - is_fraud: bool
    - fraud_score: float
    - risk_level: str (low, medium, high)
    - velocity_flags: dict
    """
    pass
