import React from 'react';

interface SymbolStats {
  symbol: string;
  trades: number;
  profit: number;
  winRate: number;
}

interface SymbolBreakdownChartProps {
  data: SymbolStats[];
}

const SymbolBreakdownChart: React.FC<SymbolBreakdownChartProps> = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-400">
        No data available
      </div>
    );
  }

  const sortedData = [...data].sort((a, b) => b.trades - a.trades).slice(0, 10);
  const maxTrades = Math.max(...sortedData.map(d => d.trades));

  return (
    <div className="space-y-3">
      {sortedData.map((item, index) => {
        const percentage = maxTrades > 0 ? (item.trades / maxTrades) * 100 : 0;
        const isProfit = item.profit >= 0;

        return (
          <div key={index} className="space-y-1">
            <div className="flex justify-between items-center text-sm">
              <span className="font-semibold text-slate-700">{item.symbol}</span>
              <div className="flex items-center gap-3">
                <span className="text-slate-600">{item.trades} trades</span>
                <span className={`font-semibold ${isProfit ? 'text-green-600' : 'text-red-600'}`}>
                  ${item.profit.toFixed(2)}
                </span>
                <span className="text-slate-600 text-xs">
                  {item.winRate.toFixed(0)}% WR
                </span>
              </div>
            </div>

            <div className="relative h-6 bg-slate-100 rounded-lg overflow-hidden">
              <div
                className={`absolute inset-y-0 left-0 rounded-lg transition-all duration-500 ${
                  isProfit
                    ? 'bg-gradient-to-r from-green-500 to-green-400'
                    : 'bg-gradient-to-r from-red-500 to-red-400'
                }`}
                style={{ width: `${percentage}%` }}
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xs font-medium text-slate-700 mix-blend-difference">
                  {percentage.toFixed(0)}%
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default SymbolBreakdownChart;
