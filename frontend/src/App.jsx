import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from './components/Sidebar';
import StockChart from './components/StockChart';
import StockSummary from './components/StockSummary';
import { Loader2, Menu } from 'lucide-react';

const API_BASE_URL = 'http://localhost:8000';

function App() {
  const [companies, setCompanies] = useState([]);
  const [selectedSymbol, setSelectedSymbol] = useState(null);
  const [compareSymbol, setCompareSymbol] = useState(null);
  const [isComparing, setIsComparing] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [stockData, setStockData] = useState(null);
  const [compareStockData, setCompareStockData] = useState(null);
  const [summaryData, setSummaryData] = useState(null);
  const [predictionData, setPredictionData] = useState(null);
  const [comparisonSummary, setComparisonSummary] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch companies on mount
  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/companies`);
        setCompanies(response.data);
        if (response.data.length > 0) {
          setSelectedSymbol(response.data[0].symbol);
        }
      } catch (err) {
        console.error("Failed to fetch companies", err);
        setError("Failed to load companies. Is the backend running?");
      }
    };

    fetchCompanies();
  }, []);

  // Fetch stock data when selected symbol changes
  useEffect(() => {
    if (!selectedSymbol) return;

    const fetchData = async () => {
      setLoading(true);
      setError(null);
      setPredictionData(null);
      // Reset comparison data if we switch main stock, or keep it? 
      // Let's keep comparison state but we need to re-fetch if we want fresh data.

      try {
        const [dataRes, summaryRes, predictRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/data/${selectedSymbol}`),
          axios.get(`${API_BASE_URL}/summary/${selectedSymbol}`),
          axios.get(`${API_BASE_URL}/predict/${selectedSymbol}`).catch(() => ({ data: null })) // Optional endpoint
        ]);

        setStockData(dataRes.data);
        setSummaryData(summaryRes.data);
        setPredictionData(predictRes.data);

        // If comparing, fetch comparison summary again
        if (isComparing && compareSymbol) {
          const compRes = await axios.get(`${API_BASE_URL}/compare?symbol1=${selectedSymbol}&symbol2=${compareSymbol}`);
          setComparisonSummary(compRes.data);
        }

      } catch (err) {
        console.error("Failed to fetch stock data", err);
        setError(`Failed to load data for ${selectedSymbol}`);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [selectedSymbol]);

  // Fetch comparison data when compareSymbol changes
  useEffect(() => {
    if (!isComparing || !compareSymbol) {
      setCompareStockData(null);
      setComparisonSummary(null);
      return;
    }

    const fetchCompareData = async () => {
      try {
        const [dataRes, compRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/data/${compareSymbol}`),
          axios.get(`${API_BASE_URL}/compare?symbol1=${selectedSymbol}&symbol2=${compareSymbol}`)
        ]);
        setCompareStockData(dataRes.data);
        setComparisonSummary(compRes.data);
      } catch (err) {
        console.error("Failed to fetch comparison data", err);
      }
    };

    fetchCompareData();
  }, [isComparing, compareSymbol, selectedSymbol]);

  const handleSymbolSelect = (symbol) => {
    if (isComparing) {
      if (symbol !== selectedSymbol) {
        setCompareSymbol(symbol);
      }
    } else {
      setSelectedSymbol(symbol);
    }
  };

  return (
    <div className="flex h-screen bg-primary text-text overflow-hidden font-sans">
      <Sidebar
        companies={companies}
        onSelect={handleSymbolSelect}
        selectedSymbol={isComparing ? compareSymbol : selectedSymbol}
        isComparing={isComparing}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <main className="flex-1 flex flex-col h-screen overflow-hidden relative w-full">
        {/* Header */}
        <header className="h-16 border-b border-slate-700 flex items-center justify-between px-4 md:px-8 bg-primary/50 backdrop-blur-sm z-10 shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="md:hidden text-slate-300 hover:text-white p-1"
            >
              <Menu size={24} />
            </button>

            <div>
              <h2 className="text-lg md:text-xl font-bold text-white flex items-center gap-2 truncate max-w-[200px] md:max-w-none">
                {selectedSymbol ? companies.find(c => c.symbol === selectedSymbol)?.name : 'Dashboard'}
                {isComparing && compareSymbol && (
                  <>
                    <span className="text-slate-500 text-sm">vs</span>
                    <span className="text-accent truncate">{companies.find(c => c.symbol === compareSymbol)?.name || compareSymbol}</span>
                  </>
                )}
              </h2>
              <p className="text-[10px] md:text-xs text-slate-400 hidden md:block">
                {selectedSymbol} {isComparing && compareSymbol ? `vs ${compareSymbol}` : '• NASDAQ'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 md:gap-4">
            <button
              onClick={() => {
                setIsComparing(!isComparing);
                if (!isComparing) setCompareSymbol(null);
              }}
              className={`px-3 py-1.5 md:px-4 md:py-2 rounded-lg text-xs md:text-sm font-medium transition-colors whitespace-nowrap ${isComparing ? 'bg-accent text-primary' : 'bg-secondary text-slate-300 hover:bg-slate-700'}`}
            >
              {isComparing ? 'Exit' : 'Compare'}
            </button>

            <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center text-accent font-bold text-xs hidden md:flex">
              U
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
          {error && (
            <div className="bg-danger/10 border border-danger/20 text-danger p-4 rounded-lg mb-6">
              {error}
            </div>
          )}

          {loading ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-500 gap-3">
              <Loader2 className="w-10 h-10 animate-spin text-accent" />
              <p>Loading market data...</p>
            </div>
          ) : (
            <div className="max-w-7xl mx-auto space-y-6">
              {/* Summary Cards */}
              {!isComparing && <StockSummary data={summaryData} />}

              {isComparing && comparisonSummary && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <div className="bg-secondary p-4 rounded-xl border border-slate-700">
                    <div className="text-slate-400 text-xs mb-1">Price Difference</div>
                    <div className={`text-xl font-bold ${comparisonSummary.comparison.price_diff_percent >= 0 ? 'text-success' : 'text-danger'}`}>
                      {comparisonSummary.comparison.price_diff_percent.toFixed(2)}%
                    </div>
                    <div className="text-xs text-slate-500">
                      {selectedSymbol} is {comparisonSummary.comparison.price_diff_percent >= 0 ? 'more expensive' : 'cheaper'} than {compareSymbol}
                    </div>
                  </div>
                  <div className="bg-secondary p-4 rounded-xl border border-slate-700">
                    <div className="text-slate-400 text-xs mb-1">Volatility Gap</div>
                    <div className="text-xl font-bold text-white">
                      {Math.abs(comparisonSummary.comparison.volatility_diff).toFixed(4)}
                    </div>
                    <div className="text-xs text-slate-500">
                      Difference in risk score
                    </div>
                  </div>
                </div>
              )}

              {/* Main Chart */}
              <StockChart
                data={stockData}
                symbol={selectedSymbol}
                compareData={compareStockData}
                compareSymbol={compareSymbol}
              />

              {/* Additional Details / Analysis Placeholder */}
              {!isComparing && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2 bg-secondary rounded-xl p-6 border border-slate-700">
                    <h3 className="text-lg font-semibold mb-4">Market Analysis</h3>
                    <p className="text-slate-400 text-sm leading-relaxed mb-4">
                      {selectedSymbol} has shown a volatility of {summaryData?.volatility.toFixed(4)} over the last 30 days.
                      The stock is currently trading at ${(summaryData?.current_price || 0).toFixed(2)}.
                      {summaryData?.daily_return > 0
                        ? " The momentum is currently positive."
                        : " The stock is facing some downward pressure today."}
                    </p>

                    {predictionData && (
                      <div className="bg-primary/50 rounded-lg p-4 border border-slate-700">
                        <h4 className="text-sm font-semibold text-accent mb-2 flex items-center gap-2">
                          <Loader2 className="w-4 h-4" /> AI Forecast (Next 7 Days)
                        </h4>
                        <div className="flex items-center justify-between">
                          <div className="text-sm text-slate-300">
                            Trend: <span className={predictionData.trend === 'Up' ? 'text-success font-bold' : 'text-danger font-bold'}>{predictionData.trend}</span>
                          </div>
                          <div className="text-xs text-slate-500">
                            Based on Linear Regression of last 30 days
                          </div>
                        </div>
                        <div className="mt-3 grid grid-cols-7 gap-2">
                          {predictionData.forecast.map((f) => (
                            <div key={f.day} className="text-center bg-secondary p-2 rounded border border-slate-700">
                              <div className="text-[10px] text-slate-500">Day {f.day}</div>
                              <div className="text-xs font-mono">${f.price.toFixed(1)}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="bg-secondary rounded-xl p-6 border border-slate-700">
                    <h3 className="text-lg font-semibold mb-4">Key Stats</h3>
                    <div className="space-y-3">
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-400">Open</span>
                        <span className="font-mono text-white">
                          ${stockData && stockData.length > 0 ? stockData[stockData.length - 1].Open.toFixed(2) : '-'}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-400">High</span>
                        <span className="font-mono text-white">
                          ${stockData && stockData.length > 0 ? stockData[stockData.length - 1].High.toFixed(2) : '-'}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-400">Low</span>
                        <span className="font-mono text-white">
                          ${stockData && stockData.length > 0 ? stockData[stockData.length - 1].Low.toFixed(2) : '-'}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-400">Volume</span>
                        <span className="font-mono text-white">
                          {stockData && stockData.length > 0 ? (stockData[stockData.length - 1].Volume / 1000000).toFixed(2) + 'M' : '-'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
