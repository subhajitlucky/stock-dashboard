import React from 'react';
import { ArrowUp, ArrowDown, DollarSign, Activity, BarChart2, TrendingUp, TrendingDown } from 'lucide-react';

const MetricCard = ({ title, value, subValue, isPositive, icon: Icon }) => (
    <div className="bg-secondary rounded-xl p-5 border border-slate-700 shadow-sm hover:shadow-md transition-shadow">
        <div className="flex justify-between items-start mb-2">
            <div className="text-slate-400 text-sm font-medium">{title}</div>
            <div className={`p-2 rounded-lg ${isPositive ? 'bg-success/10 text-success' : 'bg-slate-700 text-slate-300'}`}>
                <Icon size={18} />
            </div>
        </div>
        <div className="text-2xl font-bold text-white mb-1">
            {value}
        </div>
        {subValue && (
            <div className={`text-xs flex items-center gap-1 ${isPositive ? 'text-success' : 'text-danger'}`}>
                {isPositive ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
                {subValue}
            </div>
        )}
    </div>
);

const StockSummary = ({ data }) => {
    if (!data) return null;

    const isPositiveReturn = data.daily_return >= 0;

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <MetricCard
                title="Current Price"
                value={`$${data.current_price.toFixed(2)}`}
                subValue={`${(data.daily_return * 100).toFixed(2)}%`}
                isPositive={isPositiveReturn}
                icon={DollarSign}
            />
            <MetricCard
                title="52-Week High"
                value={`$${data.high_52w.toFixed(2)}`}
                isPositive={true}
                icon={TrendingUp}
            />
            <MetricCard
                title="52-Week Low"
                value={`$${data.low_52w.toFixed(2)}`}
                isPositive={false}
                icon={TrendingDown}
            />
            <MetricCard
                title="Volatility (30D)"
                value={data.volatility.toFixed(4)}
                subValue="Risk Score"
                isPositive={data.volatility < 0.02} // Arbitrary threshold for "good" volatility
                icon={Activity}
            />
        </div>
    );
};

export default StockSummary;
