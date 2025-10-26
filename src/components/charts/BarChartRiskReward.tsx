import React from 'react';
import { BarChart3, Target, TrendingUp, TrendingDown } from 'lucide-react';
import { RiskRewardData } from '../../utils/chartUtils';

interface BarChartRiskRewardProps {
  data: RiskRewardData;
  title: string;
  isLoading?: boolean;
}

const BarChartRiskReward: React.FC<BarChartRiskRewardProps> = ({ 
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

  if (!data || (data.avgWin === 0 && data.avgLoss === 0)) {
    return (
      <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6">
        <h3 className="text-lg font-bold text-white mb-4">{title}</h3>
        <div className="h-64 flex items-center justify-center">
          <div className="text-center">
            <BarChart3 className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400">Tidak ada data tersedia</p>
            <p className="text-slate-500 text-sm">Tambahkan entry trading untuk melihat analisis risk/reward</p>
          </div>
        </div>
      </div>
    );
  }

  // Prepare chart data
  const maxValue = Math.max(data.avgWin, data.avgLoss);
  const winHeight = maxValue > 0 ? (data.avgWin / maxValue) * 100 : 0;
  const lossHeight = maxValue > 0 ? (data.avgLoss / maxValue) * 100 : 0;

  return (
    <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6 hover:border-purple-400/30 transition-all duration-300">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-cyan-400" />
          {title}
        </h3>
        <div className="text-right">
          <p className="text-2xl font-bold text-purple-400">{data.profitFactor.toFixed(2)}</p>
          <p className="text-slate-400 text-sm">Profit Factor</p>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-3">
          <p className="text-green-400 text-xs font-medium">Rata-rata Win</p>
          <p className="text-green-400 text-lg font-bold">${data.avgWin.toFixed(2)}</p>
        </div>
        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3">
          <p className="text-red-400 text-xs font-medium">Rata-rata Loss</p>
          <p className="text-red-400 text-lg font-bold">${data.avgLoss.toFixed(2)}</p>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-3">
          <p className="text-blue-400 text-xs font-medium">Risk/Reward</p>
          <p className="text-blue-400 text-lg font-bold">{data.riskRewardRatio.toFixed(2)}</p>
        </div>
        <div className="bg-purple-500/10 border border-purple-500/20 rounded-xl p-3">
          <p className="text-purple-400 text-xs font-medium">Expectancy</p>
          <p className={`text-lg font-bold ${data.expectancy >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            ${data.expectancy.toFixed(2)}
          </p>
        </div>
      </div>

      {/* Bar Chart */}
      <div className="h-48 relative">
        <svg className="w-full h-full" viewBox="0 0 400 150">
          <defs>
            <linearGradient id="winBarGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.9"/>
              <stop offset="100%" stopColor="#059669" stopOpacity="0.7"/>
            </linearGradient>
            <linearGradient id="lossBarGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ef4444" stopOpacity="0.9"/>
              <stop offset="100%" stopColor="#dc2626" stopOpacity="0.7"/>
            </linearGradient>
            <filter id="barGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
              <feMerge> 
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>
          
          {/* Grid lines */}
          {[0, 25, 50, 75, 100, 125].map(y => (
            <line key={y} x1="0" y1={y} x2="400" y2={y} stroke="#374151" strokeWidth="0.5" opacity="0.3" />
          ))}
          
          {/* Y-axis labels */}
          {[0, 25, 50, 75, 100].map((percentage, index) => {
            const value = (percentage / 100) * maxValue;
            const y = 130 - (percentage / 100) * 110;
            return (
              <text key={percentage} x="10" y={y} fill="#6b7280" fontSize="12">
                ${value.toFixed(0)}
              </text>
            );
          })}
          
          {/* Win Bar */}
          <g>
            <rect
              x="120"
              y={130 - (winHeight / 100) * 110}
              width="60"
              height={(winHeight / 100) * 110}
              fill="url(#winBarGradient)"
              filter="url(#barGlow)"
              rx="4"
              className="hover:opacity-80 transition-opacity duration-300 cursor-pointer"
            >
              <title>{`Average Win: $${data.avgWin.toFixed(2)}`}</title>
            </rect>
            <text x="150" y="145" textAnchor="middle" fill="#10b981" fontSize="14" fontWeight="bold">
              Win
            </text>
            <text x="150" y={125 - (winHeight / 100) * 110} textAnchor="middle" fill="#10b981" fontSize="12" fontWeight="bold">
              ${data.avgWin.toFixed(0)}
            </text>
          </g>
          
          {/* Loss Bar */}
          <g>
            <rect
              x="220"
              y={130 - (lossHeight / 100) * 110}
              width="60"
              height={(lossHeight / 100) * 110}
              fill="url(#lossBarGradient)"
              filter="url(#barGlow)"
              rx="4"
              className="hover:opacity-80 transition-opacity duration-300 cursor-pointer"
            >
              <title>{`Average Loss: $${data.avgLoss.toFixed(2)}`}</title>
            </rect>
            <text x="250" y="145" textAnchor="middle" fill="#ef4444" fontSize="14" fontWeight="bold">
              Loss
            </text>
            <text x="250" y={125 - (lossHeight / 100) * 110} textAnchor="middle" fill="#ef4444" fontSize="12" fontWeight="bold">
              ${data.avgLoss.toFixed(0)}
            </text>
          </g>
        </svg>
      </div>

      {/* Analysis Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
        <div className="bg-slate-800/30 rounded-xl p-4">
          <div className="flex items-center gap-3 mb-3">
            <Target className="w-5 h-5 text-purple-400" />
            <h4 className="text-purple-400 font-medium">Profit Factor</h4>
          </div>
          <div className="text-2xl font-bold text-white mb-2">{data.profitFactor.toFixed(2)}</div>
          <div className="text-slate-400 text-sm">
            {data.profitFactor >= 2 ? 'Excellent' : 
             data.profitFactor >= 1.5 ? 'Good' : 
             data.profitFactor >= 1 ? 'Acceptable' : 'Poor'}
          </div>
          <div className="w-full bg-slate-700 rounded-full h-2 mt-2">
            <div 
              className={`h-2 rounded-full transition-all duration-300 ${
                data.profitFactor >= 2 ? 'bg-green-500' :
                data.profitFactor >= 1.5 ? 'bg-yellow-500' :
                data.profitFactor >= 1 ? 'bg-orange-500' : 'bg-red-500'
              }`}
              style={{ width: `${Math.min(100, (data.profitFactor / 3) * 100)}%` }}
            ></div>
          </div>
        </div>

        <div className="bg-slate-800/30 rounded-xl p-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-5 h-5 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full"></div>
            <h4 className="text-cyan-400 font-medium">Risk/Reward Ratio</h4>
          </div>
          <div className="text-2xl font-bold text-white mb-2">1:{data.riskRewardRatio.toFixed(2)}</div>
          <div className="text-slate-400 text-sm">
            {data.riskRewardRatio >= 2 ? 'Excellent' : 
             data.riskRewardRatio >= 1.5 ? 'Good' : 
             data.riskRewardRatio >= 1 ? 'Acceptable' : 'Poor'}
          </div>
          <div className="w-full bg-slate-700 rounded-full h-2 mt-2">
            <div 
              className={`h-2 rounded-full transition-all duration-300 ${
                data.riskRewardRatio >= 2 ? 'bg-green-500' :
                data.riskRewardRatio >= 1.5 ? 'bg-yellow-500' :
                data.riskRewardRatio >= 1 ? 'bg-orange-500' : 'bg-red-500'
              }`}
              style={{ width: `${Math.min(100, (data.riskRewardRatio / 3) * 100)}%` }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BarChartRiskReward;