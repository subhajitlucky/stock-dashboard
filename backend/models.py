from pydantic import BaseModel
from typing import List, Optional

class StockDataPoint(BaseModel):
    Date: str
    Open: float
    High: float
    Low: float
    Close: float
    Volume: int
    Daily_Return: float
    MA_7: float
    High_52W: float
    Low_52W: float
    Volatility_30D: float

class StockSummary(BaseModel):
    symbol: str
    current_price: float
    high_52w: float
    low_52w: float
    avg_close_1y: float
    daily_return: float
    volatility: float

class Company(BaseModel):
    symbol: str
    name: str
    sector: Optional[str] = None
