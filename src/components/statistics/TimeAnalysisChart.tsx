import React from 'react';

interface TimeStats {
  hour: number;
  trades: number;
  profit: number;
  winRate: number;
}

interface TimeAnalysisChartProps {
  data: TimeStats[];
}

const TimeAnalysisChart: React.FC<TimeAnalysisChartProps> = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-400">
        No data available
      </div>
    );
  }

  const maxTrades = Math.max(...data.map(d => d.trades));
  const maxProfit = Math.max(...data.map(d => Math.abs(d.profit)));

  return (
    <div className="space-y-6">
      <div className="h-48 flex items-end gap-1">
        {data.map((item, index) => {
          const height = maxProfit > 0 ? (Math.abs(item.profit) / maxProfit) * 100 : 0;
          const isPositive = item.profit >= 0;
          const intensity = maxTrades > 0 ? (item.trades / maxTrades) : 0;

          return (
            <div key={index} className="flex-1 flex flex-col items-center gap-1 group relative">
              <div className="absolute -top-16 left-1/2 -translate-x-1/2 bg-slate-800 text-white px-3 py-2 rounded-lg text-xs opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 shadow-xl">
                <div className="font-semibold">{item.hour}:00</div>
                <div className="text-slate-300">{item.trades} trades</div>
                <div className={isPositive ? 'text-green-400' : 'text-red-400'}>
                  ${item.profit.toFixed(2)}
                </div>
                <div className="text-slate-300">
                  WR: {item.winRate.toFixed(0)}%
                </div>
              </div>

              <div
                className={`w-full rounded-t transition-all duration-300 ${
                  isPositive
                    ? 'bg-gradient-to-t from-green-500 to-green-400'
                    : 'bg-gradient-to-t from-red-500 to-red-400'
                }`}
                style={{
                  height: `${Math.max(height, 2)}%`,
                  opacity: 0.3 + (intensity * 0.7)
                }}
              />

              <span className="text-xs text-slate-600 font-medium">
                {item.hour.toString().padStart(2, '0')}
              </span>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-3 gap-4 text-center">
        <div>
          <div className="text-xs text-slate-600 mb-1">Best Hour</div>
          <div className="font-bold text-green-600">
            {data.reduce((best, current) => current.profit > best.profit ? current : best).hour}:00
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-600 mb-1">Most Active</div>
          <div className="font-bold text-blue-600">
            {data.reduce((best, current) => current.trades > best.trades ? current : best).hour}:00
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-600 mb-1">Highest WR</div>
          <div className="font-bold text-purple-600">
            {data.reduce((best, current) => current.winRate > best.winRate ? current : best).hour}:00
          </div>
        </div>
      </div>
    </div>
  );
};

export default TimeAnalysisChart;
