# Stock Data Intelligence Dashboard

A full-stack financial data application that provides real-time stock tracking, historical data visualization, performance comparison, and AI-powered price predictions.

## Features

### Core Features
- **Real-time Data**: Fetches live stock data using `yfinance`.
- **Interactive Dashboard**: Built with React and Recharts for dynamic visualization.
- **Stock Analysis**: Displays key metrics like Daily Return, 7-Day Moving Average, and Volatility.
- **Responsive Design**: Fully optimized for both desktop and mobile devices.

### Advanced Features
- **Stock Comparison**: Compare two stocks side-by-side to analyze relative performance (Price Difference, Volatility Gap).
- **AI Prediction**: Linear Regression model to forecast stock trends for the next 7 days.
- **Performance Optimization**: Implemented LRU Caching (5-minute TTL) in the backend to prevent rate limiting and improve response times.

## Tech Stack

### Backend
- **Framework**: FastAPI (Python)
- **Data Source**: yfinance
- **Data Processing**: Pandas, NumPy
- **Caching**: Custom In-Memory LRU Cache

### Frontend
- **Framework**: React (Vite)
- **Styling**: TailwindCSS (Premium Dark Theme)
- **Charting**: Recharts
- **Icons**: Lucide React

## Setup Instructions

### Prerequisites
- Python 3.8+
- Node.js 16+

### Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create a virtual environment and activate it:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Run the server:
   ```bash
   uvicorn main:app --reload
   ```
   The API will be available at `http://localhost:8000`.

### Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.

## API Endpoints

- `GET /companies`: List available companies.
- `GET /data/{symbol}`: Get historical stock data.
- `GET /summary/{symbol}`: Get stock summary and metrics.
- `GET /predict/{symbol}`: Get 7-day price forecast.
- `GET /compare?symbol1=X&symbol2=Y`: Compare two stocks.
