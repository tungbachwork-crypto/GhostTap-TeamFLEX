from typing import Dict, List
from datetime import datetime, timedelta
import pandas as pd


# TODO: Implement velocity calculation service
# TODO: Track user transaction history for velocity checks
# TODO: Calculate metrics like transactions per hour, amount per day, etc.

class VelocityCalculator:
    """
    Calculate velocity-based fraud indicators
    
    TODO: Implement methods:
    - calculate_transaction_frequency(user_id, time_window)
    - calculate_amount_velocity(user_id, time_window)
    - check_geographic_velocity(transactions)
    - detect_rapid_succession(user_id, threshold_minutes)
    """
    
    def __init__(self):
        # TODO: Initialize transaction history storage
        # TODO: Could use in-memory cache or database
        self.transaction_history: Dict[str, List[Dict]] = {}
    
    def calculate_velocity(self, user_id: str, current_transaction: Dict) -> Dict:
        """
        Calculate velocity metrics for a user's transaction
        
        Args:
            user_id: User identifier
            current_transaction: Current transaction data
            
        Returns:
            Dictionary with velocity metrics
            
        TODO: Implement velocity calculations:
        - transactions_last_hour: int
        - transactions_last_day: int
        - total_amount_last_hour: float
        - total_amount_last_day: float
        - geographic_distance_from_last: float (km)
        - time_since_last_transaction: float (minutes)
        """
        pass
    
    def add_transaction(self, user_id: str, transaction: Dict):
        """
        Add transaction to history for velocity tracking
        
        TODO: Implement transaction history management
        - Store transaction in history
        - Clean up old transactions (older than 30 days)
        """
        pass
    
    def get_user_history(self, user_id: str, time_window_hours: int = 24) -> pd.DataFrame:
        """
        Get user's transaction history within time window
        
        TODO: Implement history retrieval
        - Filter transactions by time window
        - Return as pandas DataFrame for analysis
        """
        pass


# Global instance
velocity_calculator = VelocityCalculator()


def calculate_velocity(user_id: str, transaction: Dict) -> Dict:
    """
    Convenience function to calculate velocity metrics
    
    TODO: Use the global velocity_calculator instance
    """
    pass
