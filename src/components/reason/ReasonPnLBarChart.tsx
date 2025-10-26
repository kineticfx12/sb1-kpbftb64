import React from 'react';
import { BarChart3, TrendingUp, TrendingDown } from 'lucide-react';
import { ReasonData, reasonUtils } from '../../utils/reasonUtils';

interface ReasonPnLBarChartProps {
  data: ReasonData[];
  title: string;
  onReasonClick: (reason: ReasonData) => void;
  isLoading?: boolean;
}

const ReasonPnLBarChart: React.FC<ReasonPnLBarChartProps> = ({
  data,
  title,
  onReasonClick,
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

  if (!data || data.length === 0) {
    return (
      <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6">
        <h3 className="text-lg font-bold text-white mb-4">{title}</h3>
        <div className="h-64 flex items-center justify-center">
          <div className="text-center">
            <BarChart3 className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400">Tidak ada data reason</p>
            <p className="text-slate-500 text-sm">Tambahkan reason pada entry trading</p>
          </div>
        </div>
      </div>
    );
  }

  // Sort by average P&L (best performing first)
  const sortedData = [...data].sort((a, b) => b.avgPnL - a.avgPnL);
  
  // Take top 10 for better visualization
  const topReasons = sortedData.slice(0, 10);
  
  // Calculate chart dimensions
  const maxAbsPnL = Math.max(...topReasons.map(r => Math.abs(r.avgPnL)));
  const chartHeight = 200;
  const barHeight = 16;
  const barSpacing = 4;

  return (
    <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6 hover:border-green-400/30 transition-all duration-300 animate-slide-up">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-cyan-400" />
          {title}
        </h3>
        <div className="text-right">
          <p className="text-2xl font-bold text-green-400">
            ${topReasons.length > 0 ? topReasons[0].avgPnL.toFixed(0) : '0'}
          </p>
          <p className="text-slate-400 text-sm">Best Avg P&L</p>
        </div>
      </div>

      {/* Performance Summary */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-3">
          <p className="text-green-400 text-xs font-medium">Best Reason</p>
          <p className="text-green-400 text-sm font-bold">
            ${topReasons.length > 0 ? topReasons[0].avgPnL.toFixed(0) : '0'}
          </p>
        </div>
        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3">
          <p className="text-red-400 text-xs font-medium">Worst Reason</p>
          <p className="text-red-400 text-sm font-bold">
            ${topReasons.length > 0 ? topReasons[topReasons.length - 1].avgPnL.toFixed(0) : '0'}
          </p>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-3">
          <p className="text-blue-400 text-xs font-medium">Total Reasons</p>
          <p className="text-blue-400 text-sm font-bold">{data.length}</p>
        </div>
      </div>

      {/* Bar Chart */}
      <div className="space-y-3 max-h-80 overflow-y-auto sidebar-scroll">
        {topReasons.map((reason, index) => {
          const performance = reasonUtils.getReasonPerformance(reason.avgPnL);
          const barWidth = maxAbsPnL > 0 ? (Math.abs(reason.avgPnL) / maxAbsPnL) * 100 : 0;
          const isPositive = reason.avgPnL >= 0;
          
          return (
            <div
              key={index}
              onClick={() => onReasonClick(reason)}
              className="group bg-slate-800/30 hover:bg-slate-700/50 rounded-xl p-4 cursor-pointer transition-all duration-300 hover:scale-105 animate-fade-in"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* Reason Header */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex-1 min-w-0">
                  <h4 className="text-white font-medium text-sm truncate group-hover:text-cyan-100 transition-colors duration-300">
                    {reason.reason.length > 40 ? `${reason.reason.substring(0, 40)}...` : reason.reason}
                  </h4>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-slate-400 text-xs">{reason.count} trades</span>
                    <span className="text-slate-500 text-xs">•</span>
                    <span className={`text-xs font-medium ${performance.color}`}>
                      {performance.icon} {performance.status}
                    </span>
                    <span className="text-slate-500 text-xs">•</span>
                    <span className="text-blue-400 text-xs">
                      {reason.trades.filter(t => t.link).length} charts
                    </span>
                  </div>
                </div>
                <div className="text-right ml-4">
                  <div className={`text-lg font-bold ${isPositive ? 'text-green-400' : 'text-red-400'}`}>
                    ${isPositive ? '+' : ''}${reason.avgPnL.toFixed(0)}
                  </div>
                  <div className="text-slate-400 text-xs">{reason.percentage.toFixed(1)}%</div>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="relative">
                <div className="w-full bg-slate-700/50 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full transition-all duration-500 ${
                      isPositive ? 'bg-gradient-to-r from-green-500 to-green-400' : 'bg-gradient-to-r from-red-500 to-red-400'
                    }`}
                    style={{ width: `${barWidth}%` }}
                  />
                </div>
                
                {/* Win Rate Indicator */}
                <div className="flex items-center justify-between mt-2">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1">
                      <TrendingUp className="w-3 h-3 text-green-400" />
                      <span className="text-green-400 text-xs">{reason.winTrades}W</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <TrendingDown className="w-3 h-3 text-red-400" />
                      <span className="text-red-400 text-xs">{reason.lossTrades}L</span>
                    </div>
                  </div>
                  <span className={`text-xs font-medium ${
                    reason.winRate >= 60 ? 'text-green-400' : 
                    reason.winRate >= 40 ? 'text-yellow-400' : 'text-red-400'
                  }`}>
                    {reason.winRate.toFixed(0)}% WR
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Show More Button */}
      {data.length > 10 && (
        <div className="text-center mt-4 pt-4 border-t border-slate-700/30">
          <button className="text-cyan-400 hover:text-cyan-300 text-sm font-medium transition-colors duration-300">
            View All {data.length} Reasons
          </button>
        </div>
      )}
    </div>
  );
};

export default ReasonPnLBarChart;