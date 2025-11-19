import React from 'react';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    ReferenceLine
} from 'recharts';

const StockChart = ({ data, symbol, compareData, compareSymbol }) => {
    if (!data || data.length === 0) return <div className="h-96 flex items-center justify-center text-slate-500">No data available</div>;

    // Prepare data for chart
    // If comparing, we normalize to percentage change starting from 0
    const chartData = data.map((item, index) => {
        const compareItem = compareData && compareData[index] ? compareData[index] : null;

        if (compareData && compareItem) {
            // Normalized comparison (Percentage Change)
            const basePrice1 = data[0].Close;
            const basePrice2 = compareData[0].Close;

            return {
                Date: item.Date,
                value1: ((item.Close - basePrice1) / basePrice1) * 100,
                value2: ((compareItem.Close - basePrice2) / basePrice2) * 100,
                originalPrice1: item.Close,
                originalPrice2: compareItem.Close,
            };
        }

        // Standard single view
        return {
            Date: item.Date,
            Close: item.Close,
            MA_7: item.MA_7
        };
    });

    const isComparing = !!compareData;

    // Calculate domain
    let min, max;
    if (isComparing) {
        const allValues = chartData.flatMap(d => [d.value1, d.value2]);
        min = Math.min(...allValues);
        max = Math.max(...allValues);
    } else {
        min = Math.min(...data.map(d => d.Close));
        max = Math.max(...data.map(d => d.Close));
    }

    const padding = (max - min) * 0.1;

    return (
        <div className="bg-secondary rounded-xl border border-slate-700 p-4 md:p-6 shadow-sm h-[350px] md:h-[500px] flex flex-col">
            <div className="flex justify-between items-center mb-4 md:mb-6 shrink-0">
                <h3 className="text-lg font-semibold text-white">
                    {isComparing ? `Performance Comparison: ${symbol} vs ${compareSymbol}` : 'Price History (1 Year)'}
                </h3>
                <div className="flex gap-2">
                    {/* Legend */}
                    <div className="flex items-center gap-4 text-xs">
                        <div className="flex items-center gap-1">
                            <div className="w-3 h-3 bg-[#38bdf8] rounded-full"></div>
                            <span className="text-slate-300">{symbol}</span>
                        </div>
                        {isComparing && (
                            <div className="flex items-center gap-1">
                                <div className="w-3 h-3 bg-[#22c55e] rounded-full"></div>
                                <span className="text-slate-300">{compareSymbol}</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="flex-1 min-h-0 w-full relative">
                <div className="absolute inset-0">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart
                            data={chartData}
                            margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                        >
                            <defs>
                                <linearGradient id="colorClose" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="colorCompare" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                            <XAxis
                                dataKey="Date"
                                stroke="#94a3b8"
                                fontSize={12}
                                tickLine={false}
                                axisLine={false}
                                tickFormatter={(str) => {
                                    const date = new Date(str);
                                    return `${date.getMonth() + 1}/${date.getDate()}`;
                                }}
                                minTickGap={30}
                            />
                            <YAxis
                                stroke="#94a3b8"
                                fontSize={12}
                                tickLine={false}
                                axisLine={false}
                                domain={[min - padding, max + padding]}
                                tickFormatter={(number) => isComparing ? `${number.toFixed(0)}%` : `$${number.toFixed(0)}`}
                            />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc' }}
                                formatter={(value, name, props) => {
                                    if (isComparing) {
                                        const original = name === "value1" ? props?.payload?.originalPrice1 : props?.payload?.originalPrice2;
                                        if (original === undefined || original === null) return [`${value.toFixed(2)}%`, name === "value1" ? symbol : compareSymbol];
                                        return [`${value.toFixed(2)}% ($${original.toFixed(2)})`, name === "value1" ? symbol : compareSymbol];
                                    }
                                    return [`$${value.toFixed(2)}`, 'Close Price'];
                                }}
                                labelFormatter={(label) => new Date(label).toLocaleDateString()}
                            />

                            {isComparing ? (
                                <>
                                    <Area
                                        type="monotone"
                                        dataKey="value1"
                                        stroke="#38bdf8"
                                        strokeWidth={2}
                                        fillOpacity={1}
                                        fill="url(#colorClose)"
                                        name="value1"
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="value2"
                                        stroke="#22c55e"
                                        strokeWidth={2}
                                        fillOpacity={1}
                                        fill="url(#colorCompare)"
                                        name="value2"
                                    />
                                </>
                            ) : (
                                <>
                                    <Area
                                        type="monotone"
                                        dataKey="Close"
                                        stroke="#38bdf8"
                                        strokeWidth={2}
                                        fillOpacity={1}
                                        fill="url(#colorClose)"
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="MA_7"
                                        stroke="#22c55e"
                                        strokeWidth={1}
                                        fill="none"
                                        name="7-Day MA"
                                    />
                                </>
                            )}
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};

export default StockChart;
