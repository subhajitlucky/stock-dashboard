import yfinance as yf
import pandas as pd
import numpy as np

from functools import lru_cache
import time

# Simple cache wrapper to allow expiration
class TimeToLiveCache:
    def __init__(self, seconds: int):
        self.seconds = seconds
        self.cache = {}

    def get(self, key):
        if key in self.cache:
            value, timestamp = self.cache[key]
            if time.time() - timestamp < self.seconds:
                return value
            else:
                del self.cache[key]
        return None

    def set(self, key, value):
        self.cache[key] = (value, time.time())

# Initialize cache with 5 minutes TTL
stock_cache = TimeToLiveCache(300)

def fetch_stock_data(symbol: str, period: str = "1y"):
    """
    Fetches stock data from yfinance with caching.
    """
    # Check cache first
    cache_key = f"{symbol}_{period}"
    cached_data = stock_cache.get(cache_key)
    if cached_data is not None:
        return cached_data

    ticker = yf.Ticker(symbol)
    # Fetch history
    df = ticker.history(period=period)
    
    if df.empty:
        return None
    
    # Reset index to make Date a column
    df.reset_index(inplace=True)
    
    # Ensure Date is timezone naive or consistent (yfinance returns tz-aware)
    df['Date'] = df['Date'].dt.strftime('%Y-%m-%d')
    
    # Store in cache
    stock_cache.set(cache_key, df)
    
    return df

def process_stock_data(df: pd.DataFrame):
    """
    Adds calculated metrics to the dataframe.
    """
    if df is None or df.empty:
        return None

    # Sort by date just in case
    df = df.sort_values('Date')

    # 1. Daily Return = (CLOSE - OPEN) / OPEN
    # Note: Assignment asks for (CLOSE - OPEN) / OPEN. 
    # Standard daily return is usually (Close - PrevClose) / PrevClose.
    # I will stick to the assignment formula but also add standard % change.
    df['Daily_Return'] = (df['Close'] - df['Open']) / df['Open']
    
    # 2. 7-day Moving Average
    df['MA_7'] = df['Close'].rolling(window=7).mean()
    
    # 3. 52-week High/Low (rolling) - though usually it's a scalar for the summary.
    # We can calculate it as a rolling max/min over 252 trading days (approx 1 year)
    df['High_52W'] = df['Close'].rolling(window=252, min_periods=1).max()
    df['Low_52W'] = df['Close'].rolling(window=252, min_periods=1).min()

    # 4. Volatility (Standard Deviation of Daily Returns over a window, e.g., 30 days)
    df['Volatility_30D'] = df['Daily_Return'].rolling(window=30).std()

    # Fill NaNs (for the first few days of rolling windows)
    df = df.fillna(0) # Or handle gracefully in frontend

    return df

def get_stock_prediction(symbol: str, days: int = 30):
    """
    Predicts future stock prices using simple linear regression on the last 30 days.
    Returns a list of predicted values for the next 7 days.
    """
    df = fetch_stock_data(symbol, period="3mo") # Fetch enough data
    if df is None or len(df) < 30:
        return None
    
    # Use last 30 days for training
    recent_data = df.iloc[-30:].copy()
    recent_data['Day'] = np.arange(len(recent_data))
    
    # Simple Linear Regression: y = mx + c
    x = recent_data['Day'].values
    y = recent_data['Close'].values
    
    # Polyfit degree 1 is linear regression
    slope, intercept = np.polyfit(x, y, 1)
    
    # Predict next 7 days
    future_days = np.arange(len(recent_data), len(recent_data) + 7)
    predicted_prices = slope * future_days + intercept
    
    return {
        "symbol": symbol,
        "forecast": [
            {"day": i+1, "price": price} 
            for i, price in enumerate(predicted_prices)
        ],
        "trend": "Up" if slope > 0 else "Down"
    }

def get_stock_summary(symbol: str):
    """
    Returns summary statistics for a stock.
    """
    df = fetch_stock_data(symbol, period="1y")
    if df is None:
        return None
    
    df = process_stock_data(df)
    
    latest = df.iloc[-1]
    
    # Calculate 52-week stats from the whole dataframe
    high_52w = df['Close'].max()
    low_52w = df['Close'].min()
    avg_close_1y = df['Close'].mean()
    
    return {
        "symbol": symbol,
        "current_price": latest['Close'],
        "high_52w": high_52w,
        "low_52w": low_52w,
        "avg_close_1y": avg_close_1y,
        "daily_return": latest['Daily_Return'],
        "volatility": latest['Volatility_30D']
    }
