import React from 'react';
import { TrendingDown } from 'lucide-react';

interface DrawdownData {
  date: string;
  balance: number;
  peak: number;
  drawdown: number;
  drawdownPercent: number;
}

interface DrawdownChartProps {
  data: DrawdownData[];
}

const DrawdownChart: React.FC<DrawdownChartProps> = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-400">
        No data available
      </div>
    );
  }

  const maxDrawdown = Math.max(...data.map(d => Math.abs(d.drawdown)));
  const maxDrawdownPercent = Math.max(...data.map(d => d.drawdownPercent));
  const maxBalance = Math.max(...data.map(d => d.balance));
  const minBalance = Math.min(...data.map(d => d.balance));

  const getYPosition = (value: number, max: number, min: number) => {
    if (max === min) return 50;
    return ((max - value) / (max - min)) * 100;
  };

  const balancePath = data.map((point, index) => {
    const x = (index / (data.length - 1)) * 100;
    const y = getYPosition(point.balance, maxBalance, minBalance);
    return `${index === 0 ? 'M' : 'L'} ${x},${y}`;
  }).join(' ');

  const peakPath = data.map((point, index) => {
    const x = (index / (data.length - 1)) * 100;
    const y = getYPosition(point.peak, maxBalance, minBalance);
    return `${index === 0 ? 'M' : 'L'} ${x},${y}`;
  }).join(' ');

  const areaPath = `${balancePath} L 100,100 L 0,100 Z`;

  const maxDD = data.reduce((max, current) =>
    current.drawdownPercent > max.drawdownPercent ? current : max
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-red-50 rounded-lg p-4">
          <div className="text-xs text-slate-600 mb-1">Max Drawdown</div>
          <div className="text-xl font-bold text-red-600">
            ${maxDrawdown.toFixed(2)}
          </div>
          <div className="text-xs text-red-500 mt-1">
            {maxDrawdownPercent.toFixed(2)}%
          </div>
        </div>

        <div className="bg-orange-50 rounded-lg p-4">
          <div className="text-xs text-slate-600 mb-1">Current Drawdown</div>
          <div className="text-xl font-bold text-orange-600">
            ${Math.abs(data[data.length - 1]?.drawdown || 0).toFixed(2)}
          </div>
          <div className="text-xs text-orange-500 mt-1">
            {data[data.length - 1]?.drawdownPercent.toFixed(2)}%
          </div>
        </div>

        <div className="bg-blue-50 rounded-lg p-4">
          <div className="text-xs text-slate-600 mb-1">Peak Balance</div>
          <div className="text-xl font-bold text-blue-600">
            ${maxBalance.toFixed(2)}
          </div>
        </div>
      </div>

      <div className="relative">
        <svg
          viewBox="0 0 100 100"
          className="w-full h-64"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="balanceGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgb(59, 130, 246)" stopOpacity="0.3" />
              <stop offset="100%" stopColor="rgb(59, 130, 246)" stopOpacity="0.05" />
            </linearGradient>

            <linearGradient id="drawdownGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgb(239, 68, 68)" stopOpacity="0.2" />
              <stop offset="100%" stopColor="rgb(239, 68, 68)" stopOpacity="0.05" />
            </linearGradient>
          </defs>

          <path
            d={areaPath}
            fill="url(#balanceGradient)"
            opacity="0.5"
          />

          <path
            d={peakPath}
            fill="none"
            stroke="rgb(34, 197, 94)"
            strokeWidth="0.5"
            strokeDasharray="2,2"
            vectorEffect="non-scaling-stroke"
          />

          <path
            d={balancePath}
            fill="none"
            stroke="rgb(59, 130, 246)"
            strokeWidth="0.8"
            vectorEffect="non-scaling-stroke"
          />

          {data.map((point, index) => {
            const x = (index / (data.length - 1)) * 100;
            const balanceY = getYPosition(point.balance, maxBalance, minBalance);
            const peakY = getYPosition(point.peak, maxBalance, minBalance);

            return (
              <g key={index}>
                {point.drawdown < -1 && (
                  <line
                    x1={x}
                    y1={peakY}
                    x2={x}
                    y2={balanceY}
                    stroke="rgb(239, 68, 68)"
                    strokeWidth="0.3"
                    opacity="0.4"
                    vectorEffect="non-scaling-stroke"
                  />
                )}

                <circle
                  cx={x}
                  cy={balanceY}
                  r="0.8"
                  fill={point.drawdown < -10 ? 'rgb(239, 68, 68)' : 'rgb(59, 130, 246)'}
                  className="cursor-pointer hover:r-2 transition-all"
                  vectorEffect="non-scaling-stroke"
                >
                  <title>
                    {point.date}
                    {'\n'}Balance: ${point.balance.toFixed(2)}
                    {'\n'}Peak: ${point.peak.toFixed(2)}
                    {'\n'}Drawdown: ${point.drawdown.toFixed(2)} ({point.drawdownPercent.toFixed(2)}%)
                  </title>
                </circle>
              </g>
            );
          })}
        </svg>

        <div className="absolute top-0 left-0 right-0 flex justify-between px-2 text-xs text-slate-500">
          <span>${maxBalance.toFixed(0)}</span>
          <div className="flex items-center gap-1 text-red-500">
            <TrendingDown className="w-3 h-3" />
            <span>Risk / Loss</span>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 flex justify-between px-2 text-xs text-slate-500">
          <span>{data[0]?.date}</span>
          <span>{data[data.length - 1]?.date}</span>
        </div>
      </div>

      <div className="flex gap-4 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-8 h-0.5 bg-blue-500"></div>
          <span className="text-slate-600">Balance</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-8 h-0.5 bg-green-500 border-dashed border-t-2 border-green-500"></div>
          <span className="text-slate-600">Peak</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-0.5 h-4 bg-red-400"></div>
          <span className="text-slate-600">Drawdown</span>
        </div>
      </div>

      {maxDD.drawdownPercent > 20 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <TrendingDown className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold text-red-800 mb-1">High Risk Alert</div>
              <div className="text-sm text-red-700">
                Maximum drawdown of {maxDD.drawdownPercent.toFixed(2)}% detected on {maxDD.date}.
                Consider reviewing your risk management strategy.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DrawdownChart;
