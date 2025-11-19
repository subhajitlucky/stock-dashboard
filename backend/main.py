from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from typing import List
from services.data_service import fetch_stock_data, process_stock_data, get_stock_summary
from models import StockDataPoint, StockSummary, Company

app = FastAPI(title="Stock Data Intelligence Dashboard")

# CORS configuration
origins = [
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mock list of companies
COMPANIES = [
    {"symbol": "AAPL", "name": "Apple Inc.", "sector": "Technology"},
    {"symbol": "MSFT", "name": "Microsoft Corp.", "sector": "Technology"},
    {"symbol": "GOOGL", "name": "Alphabet Inc.", "sector": "Technology"},
    {"symbol": "AMZN", "name": "Amazon.com Inc.", "sector": "Consumer Cyclical"},
    {"symbol": "TSLA", "name": "Tesla Inc.", "sector": "Consumer Cyclical"},
    {"symbol": "INFY.NS", "name": "Infosys Ltd", "sector": "Technology"},
    {"symbol": "TCS.NS", "name": "Tata Consultancy Services", "sector": "Technology"},
    {"symbol": "RELIANCE.NS", "name": "Reliance Industries", "sector": "Energy"},
]

@app.get("/", tags=["Health"])
def read_root():
    return {"message": "Welcome to Stock Data Intelligence API"}

@app.get("/companies", response_model=List[Company], tags=["Stocks"])
def get_companies():
    """Returns a list of available companies."""
    return COMPANIES

@app.get("/data/{symbol}", response_model=List[StockDataPoint], tags=["Stocks"])
def get_stock_data(symbol: str, period: str = "1y"):
    """Returns stock data with calculated metrics."""
    df = fetch_stock_data(symbol, period)
    if df is None:
        raise HTTPException(status_code=404, detail="Stock data not found")
    
    df = process_stock_data(df)
    
    # Convert to list of dicts for JSON response
    # Handle NaN values by replacing with None or 0, Pydantic handles float/None well usually but JSON standard doesn't like NaN
    df = df.fillna(0)
    
    return df.to_dict(orient="records")

@app.get("/summary/{symbol}", response_model=StockSummary, tags=["Stocks"])
def get_summary(symbol: str):
    """Returns 52-week high, low, and average close."""
    summary = get_stock_summary(symbol)
    if summary is None:
        raise HTTPException(status_code=404, detail="Stock data not found")
    return summary

@app.get("/compare", tags=["Stocks"])
def compare_stocks(symbol1: str, symbol2: str):
    """Compare two stocks' performance."""
    summary1 = get_stock_summary(symbol1)
    summary2 = get_stock_summary(symbol2)
    
    if not summary1 or not summary2:
        raise HTTPException(status_code=404, detail="One or both stocks not found")
        
    return {
        "stock1": summary1,
        "stock2": summary2,
        "comparison": {
            "price_diff_percent": ((summary1["current_price"] - summary2["current_price"]) / summary2["current_price"]) * 100,
            "volatility_diff": summary1["volatility"] - summary2["volatility"]
        }
    }

@app.get("/predict/{symbol}", tags=["ML"])
def predict_stock(symbol: str):
    """Predict stock trend for next 7 days using Linear Regression."""
    from services.data_service import get_stock_prediction
    prediction = get_stock_prediction(symbol)
    if prediction is None:
        raise HTTPException(status_code=404, detail="Not enough data for prediction")
    return prediction
