import React from 'react';
import { TrendingUp, TrendingDown, Activity, X } from 'lucide-react';

const Sidebar = ({ companies, onSelect, selectedSymbol, isComparing, isOpen, onClose }) => {
    return (
        <>
            {/* Mobile Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-20 md:hidden"
                    onClick={onClose}
                />
            )}

            {/* Sidebar Container */}
            <div className={`
                fixed md:static inset-y-0 left-0 z-30
                w-64 bg-secondary border-r border-slate-700 h-screen overflow-y-auto flex flex-col
                transform transition-transform duration-300 ease-in-out
                ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
            `}>
                <div className="p-4 border-b border-slate-700 flex justify-between items-center">
                    <h1 className="text-xl font-bold text-accent flex items-center gap-2">
                        <Activity className="w-6 h-6" />
                        StockIntel
                    </h1>
                    <button onClick={onClose} className="md:hidden text-slate-400 hover:text-white">
                        <X size={20} />
                    </button>
                </div>
                <div className="flex-1 p-2">
                    <h2 className="text-xs font-semibold text-muted uppercase tracking-wider mb-3 px-2">
                        {isComparing ? 'Select Stock to Compare' : 'Market Watch'}
                    </h2>
                    <div className="space-y-1">
                        {companies.map((company) => (
                            <button
                                key={company.symbol}
                                onClick={() => {
                                    onSelect(company.symbol);
                                    onClose(); // Close sidebar on selection on mobile
                                }}
                                className={`w-full text-left px-3 py-3 rounded-lg transition-all duration-200 flex items-center justify-between group ${selectedSymbol === company.symbol
                                        ? isComparing ? 'bg-green-500/10 text-green-500 border border-green-500/20' : 'bg-accent/10 text-accent border border-accent/20'
                                        : 'text-slate-300 hover:bg-slate-700/50'
                                    }`}
                            >
                                <div>
                                    <div className="font-medium">{company.symbol}</div>
                                    <div className="text-xs text-slate-500 truncate max-w-[120px]">{company.name}</div>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
                <div className="p-4 border-t border-slate-700 text-xs text-slate-500 text-center">
                    Data provided by yfinance
                </div>
            </div>
        </>
    );
};

export default Sidebar;
