import React from 'react';
import { PieChart, TrendingUp, TrendingDown } from 'lucide-react';
import { WinLossData } from '../../utils/chartUtils';

interface DonutChartWinLossProps {
  data: WinLossData;
  title: string;
  isLoading?: boolean;
}

const DonutChartWinLoss: React.FC<DonutChartWinLossProps> = ({ 
  data, 
  title, 
  isLoading = false 
}) => {
  if (isLoading) {
    return (
      <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6">
        <h3 className="text-lg font-bold text-white mb-4">{title}</h3>
        <div className="h-64 flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <div className="w-8 h-8 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-slate-400">Loading Data...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!data || data.totalTrades === 0) {
    return (
      <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6">
        <h3 className="text-lg font-bold text-white mb-4">{title}</h3>
        <div className="h-64 flex items-center justify-center">
          <div className="text-center">
            <PieChart className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400">Tidak ada data tersedia</p>
            <p className="text-slate-500 text-sm">Tambahkan entry trading untuk melihat statistik</p>
          </div>
        </div>
      </div>
    );
  }

  // Calculate percentages and angles
  const winPercentage = (data.wins / data.totalTrades) * 100;
  const lossPercentage = (data.losses / data.totalTrades) * 100;
  const breakevenPercentage = (data.breakeven / data.totalTrades) * 100;

  // Calculate angles for donut segments
  const winAngle = (data.wins / data.totalTrades) * 360;
  const lossAngle = (data.losses / data.totalTrades) * 360;
  const breakevenAngle = (data.breakeven / data.totalTrades) * 360;

  // SVG path calculation for donut segments
  const createArcPath = (startAngle: number, endAngle: number, outerRadius: number, innerRadius: number) => {
    const start = polarToCartesian(100, 100, outerRadius, endAngle);
    const end = polarToCartesian(100, 100, outerRadius, startAngle);
    const innerStart = polarToCartesian(100, 100, innerRadius, endAngle);
    const innerEnd = polarToCartesian(100, 100, innerRadius, startAngle);
    
    const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
    
    return [
      "M", start.x, start.y, 
      "A", outerRadius, outerRadius, 0, largeArcFlag, 0, end.x, end.y,
      "L", innerEnd.x, innerEnd.y,
      "A", innerRadius, innerRadius, 0, largeArcFlag, 1, innerStart.x, innerStart.y,
      "Z"
    ].join(" ");
  };

  function polarToCartesian(centerX: number, centerY: number, radius: number, angleInDegrees: number) {
    const angleInRadians = (angleInDegrees - 90) * Math.PI / 180.0;
    return {
      x: centerX + (radius * Math.cos(angleInRadians)),
      y: centerY + (radius * Math.sin(angleInRadians))
    };
  }

  return (
    <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6 hover:border-green-400/30 transition-all duration-300">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <PieChart className="w-5 h-5 text-cyan-400" />
          {title}
        </h3>
        <div className="text-right">
          <p className="text-2xl font-bold text-green-400">{data.winRate.toFixed(1)}%</p>
          <p className="text-slate-400 text-sm">Win Rate</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Donut Chart */}
        <div className="flex items-center justify-center">
          <div className="relative">
            <svg width="200" height="200" className="transform -rotate-90">
              <defs>
                <filter id="donutGlow" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
                  <feMerge> 
                    <feMergeNode in="coloredBlur"/>
                    <feMergeNode in="SourceGraphic"/>
                  </feMerge>
                </filter>
              </defs>
              
              {/* Win segment */}
              {data.wins > 0 && (
                <path
                  d={createArcPath(0, winAngle, 80, 50)}
                  fill="#10b981"
                  filter="url(#donutGlow)"
                  className="hover:opacity-80 transition-opacity duration-300 cursor-pointer"
                >
                  <title>{`Winning Trades: ${data.wins} (${winPercentage.toFixed(1)}%)`}</title>
                </path>
              )}
              
              {/* Loss segment */}
              {data.losses > 0 && (
                <path
                  d={createArcPath(winAngle, winAngle + lossAngle, 80, 50)}
                  fill="#ef4444"
                  filter="url(#donutGlow)"
                  className="hover:opacity-80 transition-opacity duration-300 cursor-pointer"
                >
                  <title>{`Losing Trades: ${data.losses} (${lossPercentage.toFixed(1)}%)`}</title>
                </path>
              )}
              
              {/* Breakeven segment */}
              {data.breakeven > 0 && (
                <path
                  d={createArcPath(winAngle + lossAngle, 360, 80, 50)}
                  fill="#f59e0b"
                  filter="url(#donutGlow)"
                  className="hover:opacity-80 transition-opacity duration-300 cursor-pointer"
                >
                  <title>{`Breakeven Trades: ${data.breakeven} (${breakevenPercentage.toFixed(1)}%)`}</title>
                </path>
              )}
            </svg>
            
            {/* Center text */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="text-2xl font-bold text-white">{data.totalTrades}</div>
              <div className="text-slate-400 text-sm">Total Trades</div>
            </div>
          </div>
        </div>

        {/* Statistics */}
        <div className="space-y-4">
          <div className="flex items-center justify-between p-3 bg-green-500/10 rounded-xl border border-green-500/20">
            <div className="flex items-center gap-3">
              <TrendingUp className="w-5 h-5 text-green-400" />
              <span className="text-green-400 font-medium">Winning Trades</span>
            </div>
            <div className="text-right">
              <div className="text-xl font-bold text-green-400">{data.wins}</div>
              <div className="text-green-300 text-sm">{winPercentage.toFixed(1)}%</div>
            </div>
          </div>

          <div className="flex items-center justify-between p-3 bg-red-500/10 rounded-xl border border-red-500/20">
            <div className="flex items-center gap-3">
              <TrendingDown className="w-5 h-5 text-red-400" />
              <span className="text-red-400 font-medium">Losing Trades</span>
            </div>
            <div className="text-right">
              <div className="text-xl font-bold text-red-400">{data.losses}</div>
              <div className="text-red-300 text-sm">{lossPercentage.toFixed(1)}%</div>
            </div>
          </div>

          {data.breakeven > 0 && (
            <div className="flex items-center justify-between p-3 bg-yellow-500/10 rounded-xl border border-yellow-500/20">
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 bg-yellow-500 rounded-full"></div>
                <span className="text-yellow-400 font-medium">Breakeven</span>
              </div>
              <div className="text-right">
                <div className="text-xl font-bold text-yellow-400">{data.breakeven}</div>
                <div className="text-yellow-300 text-sm">{breakevenPercentage.toFixed(1)}%</div>
              </div>
            </div>
          )}

          {/* Win Rate Summary */}
          <div className="p-3 bg-slate-800/30 rounded-xl border border-slate-600/30">
            <div className="text-center">
              <div className="text-2xl font-bold text-cyan-400 mb-1">{data.winRate.toFixed(1)}%</div>
              <div className="text-slate-400 text-sm">Overall Win Rate</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DonutChartWinLoss;