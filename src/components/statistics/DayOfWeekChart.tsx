import React from 'react';

interface DayStats {
  day: string;
  trades: number;
  profit: number;
  winRate: number;
}

interface DayOfWeekChartProps {
  data: DayStats[];
}

const DayOfWeekChart: React.FC<DayOfWeekChartProps> = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-400">
        No data available
      </div>
    );
  }

  const maxProfit = Math.max(...data.map(d => Math.abs(d.profit)));
  const maxTrades = Math.max(...data.map(d => d.trades));

  return (
    <div className="space-y-4">
      <div className="h-64 flex items-end gap-3">
        {data.map((item, index) => {
          const height = maxProfit > 0 ? (Math.abs(item.profit) / maxProfit) * 100 : 0;
          const isPositive = item.profit >= 0;
          const barWidth = maxTrades > 0 ? 60 + (item.trades / maxTrades) * 40 : 60;

          return (
            <div key={index} className="flex-1 flex flex-col items-center gap-2 group relative">
              <div className="absolute -top-20 left-1/2 -translate-x-1/2 bg-slate-800 text-white px-3 py-2 rounded-lg text-xs opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 shadow-xl">
                <div className="font-semibold text-center mb-1">{item.day}</div>
                <div className={`font-bold text-center ${isPositive ? 'text-green-400' : 'text-red-400'}`}>
                  ${item.profit.toFixed(2)}
                </div>
                <div className="text-slate-300 text-center">{item.trades} trades</div>
                <div className="text-slate-300 text-center">WR: {item.winRate.toFixed(0)}%</div>
              </div>

              <div className="flex flex-col items-center gap-1 w-full">
                <div
                  className={`rounded-t transition-all duration-500 shadow-lg ${
                    isPositive
                      ? 'bg-gradient-to-t from-blue-600 via-blue-500 to-blue-400'
                      : 'bg-gradient-to-t from-orange-600 via-orange-500 to-orange-400'
                  }`}
                  style={{
                    height: `${Math.max(height, 2)}%`,
                    width: `${barWidth}%`
                  }}
                >
                  <div className="text-xs font-semibold text-white text-center mt-2">
                    {item.profit > 0 ? '+' : ''}{item.profit.toFixed(0)}
                  </div>
                </div>
              </div>

              <div className="text-xs text-slate-700 font-semibold text-center">
                {item.day}
              </div>
              <div className="text-xs text-slate-500 text-center">
                {item.trades}
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-2 gap-4 text-sm">
        <div className="flex justify-between items-center p-2 bg-green-50 rounded-lg">
          <span className="text-slate-600">Best Day:</span>
          <span className="font-bold text-green-600">
            {data.reduce((best, current) => current.profit > best.profit ? current : best).day}
          </span>
        </div>
        <div className="flex justify-between items-center p-2 bg-blue-50 rounded-lg">
          <span className="text-slate-600">Most Active:</span>
          <span className="font-bold text-blue-600">
            {data.reduce((best, current) => current.trades > best.trades ? current : best).day}
          </span>
        </div>
      </div>
    </div>
  );
};

export default DayOfWeekChart;
