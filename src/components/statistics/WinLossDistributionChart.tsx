import React from 'react';

interface DistributionData {
  range: string;
  wins: number;
  losses: number;
}

interface WinLossDistributionChartProps {
  data: DistributionData[];
}

const WinLossDistributionChart: React.FC<WinLossDistributionChartProps> = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-400">
        No data available
      </div>
    );
  }

  const maxCount = Math.max(...data.map(d => Math.max(d.wins, d.losses)));

  return (
    <div className="space-y-4">
      <div className="flex gap-4 text-xs font-semibold mb-2">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-gradient-to-r from-green-500 to-green-400"></div>
          <span className="text-slate-600">Wins</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-gradient-to-r from-red-500 to-red-400"></div>
          <span className="text-slate-600">Losses</span>
        </div>
      </div>

      <div className="space-y-3">
        {data.map((item, index) => {
          const winsPercentage = maxCount > 0 ? (item.wins / maxCount) * 100 : 0;
          const lossesPercentage = maxCount > 0 ? (item.losses / maxCount) * 100 : 0;

          return (
            <div key={index} className="space-y-2">
              <div className="text-sm font-semibold text-slate-700">{item.range}</div>

              <div className="flex gap-2 items-center">
                <div className="flex-1">
                  <div className="h-8 bg-slate-100 rounded-lg overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-green-600 to-green-400 flex items-center justify-end px-2 transition-all duration-500"
                      style={{ width: `${winsPercentage}%` }}
                    >
                      {item.wins > 0 && (
                        <span className="text-xs font-semibold text-white">
                          {item.wins}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="w-12 text-center text-xs font-semibold text-slate-600">
                  {item.wins + item.losses}
                </div>

                <div className="flex-1">
                  <div className="h-8 bg-slate-100 rounded-lg overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-l from-red-600 to-red-400 flex items-center justify-start px-2 transition-all duration-500"
                      style={{ width: `${lossesPercentage}%` }}
                    >
                      {item.losses > 0 && (
                        <span className="text-xs font-semibold text-white">
                          {item.losses}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default WinLossDistributionChart;
