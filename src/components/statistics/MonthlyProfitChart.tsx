import React from 'react';

interface MonthlyStats {
  month: string;
  profit: number;
  trades: number;
  winRate: number;
}

interface MonthlyProfitChartProps {
  data: MonthlyStats[];
}

const MonthlyProfitChart: React.FC<MonthlyProfitChartProps> = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-400">
        No data available
      </div>
    );
  }

  const maxProfit = Math.max(...data.map(d => Math.abs(d.profit)));

  return (
    <div className="space-y-4">
      <div className="h-64 flex items-end gap-2">
        {data.map((item, index) => {
          const height = maxProfit > 0 ? (Math.abs(item.profit) / maxProfit) * 100 : 0;
          const isPositive = item.profit >= 0;

          return (
            <div key={index} className="flex-1 flex flex-col items-center gap-2 group relative">
              <div className="absolute -top-20 left-1/2 -translate-x-1/2 bg-slate-800 text-white px-3 py-2 rounded-lg text-xs opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 shadow-xl">
                <div className="font-semibold text-center mb-1">{item.month}</div>
                <div className={`font-bold text-center ${isPositive ? 'text-green-400' : 'text-red-400'}`}>
                  ${item.profit.toFixed(2)}
                </div>
                <div className="text-slate-300 text-center">{item.trades} trades</div>
                <div className="text-slate-300 text-center">WR: {item.winRate.toFixed(0)}%</div>
              </div>

              <div
                className={`w-full rounded-t transition-all duration-500 shadow-lg ${
                  isPositive
                    ? 'bg-gradient-to-t from-green-600 via-green-500 to-green-400'
                    : 'bg-gradient-to-t from-red-600 via-red-500 to-red-400'
                }`}
                style={{ height: `${Math.max(height, 2)}%` }}
              >
                <div className="text-xs font-semibold text-white text-center mt-2 px-1">
                  {item.profit > 0 ? '+' : ''}{item.profit.toFixed(0)}
                </div>
              </div>

              <div className="text-xs text-slate-600 font-medium text-center">
                {item.month}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MonthlyProfitChart;
