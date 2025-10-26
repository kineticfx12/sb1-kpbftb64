import React from 'react';

interface ProfitLossChartProps {
  data: Array<{
    date: string;
    profit: number;
    cumulativeProfit: number;
  }>;
}

const ProfitLossChart: React.FC<ProfitLossChartProps> = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-400">
        No data available
      </div>
    );
  }

  const maxProfit = Math.max(...data.map(d => Math.abs(d.profit)));
  const maxCumulative = Math.max(...data.map(d => Math.abs(d.cumulativeProfit)));
  const maxValue = Math.max(maxProfit, maxCumulative);

  return (
    <div className="space-y-4">
      <div className="h-64 flex items-end gap-1">
        {data.map((item, index) => {
          const height = maxValue > 0 ? (Math.abs(item.cumulativeProfit) / maxValue) * 100 : 0;
          const isPositive = item.profit >= 0;

          return (
            <div key={index} className="flex-1 flex flex-col items-center gap-1 group relative">
              <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-800 text-white px-2 py-1 rounded text-xs opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                <div className="font-semibold">{item.date}</div>
                <div className={isPositive ? 'text-green-400' : 'text-red-400'}>
                  ${item.profit.toFixed(2)}
                </div>
                <div className="text-slate-300">
                  Cumulative: ${item.cumulativeProfit.toFixed(2)}
                </div>
              </div>

              <div
                className={`w-full rounded-t transition-all duration-300 ${
                  isPositive
                    ? 'bg-gradient-to-t from-green-500 to-green-400'
                    : 'bg-gradient-to-t from-red-500 to-red-400'
                }`}
                style={{ height: `${Math.max(height, 2)}%` }}
              />
            </div>
          );
        })}
      </div>

      <div className="flex justify-between text-xs text-slate-500 px-2">
        <span>{data[0]?.date}</span>
        <span>{data[data.length - 1]?.date}</span>
      </div>
    </div>
  );
};

export default ProfitLossChart;
