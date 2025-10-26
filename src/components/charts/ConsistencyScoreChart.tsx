import React from 'react';
import { Target, TrendingUp, BarChart3, Award } from 'lucide-react';

interface ConsistencyScoreChartProps {
  largestProfit: number;
  totalProfit: number;
  isLoading?: boolean;
}

const ConsistencyScoreChart: React.FC<ConsistencyScoreChartProps> = ({
  largestProfit,
  totalProfit,
  isLoading = false
}) => {
  if (isLoading) {
    return (
      <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <Target className="w-5 h-5 text-cyan-400" />
          Consistency Score
        </h3>
        <div className="h-32 flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <div className="w-8 h-8 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-slate-400">Loading Data...</p>
          </div>
        </div>
      </div>
    );
  }

  // Calculate consistency score
  const consistencyScore = totalProfit > 0 ? (largestProfit / totalProfit) * 100 : 0;
  
  // Determine score status and color
  const getScoreStatus = (score: number) => {
    if (score <= 10) return { status: 'Excellent', color: 'text-green-400', bgColor: 'bg-green-500', description: 'Sangat konsisten' };
    if (score <= 20) return { status: 'Good', color: 'text-blue-400', bgColor: 'bg-blue-500', description: 'Konsisten' };
    if (score <= 30) return { status: 'Average', color: 'text-yellow-400', bgColor: 'bg-yellow-500', description: 'Cukup konsisten' };
    if (score <= 50) return { status: 'Poor', color: 'text-orange-400', bgColor: 'bg-orange-500', description: 'Kurang konsisten' };
    return { status: 'Very Poor', color: 'text-red-400', bgColor: 'bg-red-500', description: 'Tidak konsisten' };
  };

  const scoreStatus = getScoreStatus(consistencyScore);
  const barWidth = Math.min(100, consistencyScore); // Cap at 100% for display

  if (totalProfit <= 0) {
    return (
      <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <Target className="w-5 h-5 text-cyan-400" />
          Consistency Score
        </h3>
        <div className="h-32 flex items-center justify-center">
          <div className="text-center">
            <BarChart3 className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <p className="text-slate-400">Belum ada profit untuk dihitung</p>
            <p className="text-slate-500 text-sm">Tambahkan trading profit untuk melihat consistency score</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6 hover:border-cyan-400/30 transition-all duration-300">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <Target className="w-5 h-5 text-cyan-400" />
          Consistency Score
        </h3>
        <div className="text-right">
          <p className={`text-2xl font-bold ${scoreStatus.color}`}>
            {consistencyScore.toFixed(1)}%
          </p>
          <p className="text-slate-400 text-sm">{scoreStatus.status}</p>
        </div>
      </div>

      {/* Formula Display */}
      <div className="bg-slate-800/30 rounded-xl p-4 mb-6">
        <div className="text-center">
          <p className="text-slate-400 text-sm mb-2">Formula:</p>
          <div className="text-white font-mono text-sm">
            <span className="text-green-400">${largestProfit.toFixed(2)}</span>
            <span className="text-slate-400"> ÷ </span>
            <span className="text-blue-400">${totalProfit.toFixed(2)}</span>
            <span className="text-slate-400"> × 100 = </span>
            <span className={`font-bold ${scoreStatus.color}`}>{consistencyScore.toFixed(1)}%</span>
          </div>
          <p className="text-slate-500 text-xs mt-2">
            Profit Terbesar ÷ Total Profit × 100
          </p>
        </div>
      </div>

      {/* Horizontal Progress Bar */}
      <div className="space-y-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-400">Consistency Level</span>
          <span className={`font-medium ${scoreStatus.color}`}>{scoreStatus.description}</span>
        </div>
        
        {/* Main Progress Bar */}
        <div className="relative">
          <div className="w-full bg-slate-700/50 rounded-full h-6 overflow-hidden">
            <div 
              className={`h-6 ${scoreStatus.bgColor} rounded-full transition-all duration-1000 ease-out relative overflow-hidden`}
              style={{ width: `${Math.min(barWidth, 100)}%` }}
            >
              {/* Animated shine effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer"></div>
            </div>
          </div>
          
          {/* Score indicator */}
          <div 
            className="absolute top-0 h-6 w-1 bg-white/80 rounded-full shadow-lg"
            style={{ left: `${Math.min(barWidth, 100)}%`, transform: 'translateX(-50%)' }}
          >
            <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-slate-900/90 backdrop-blur-sm rounded-lg px-2 py-1 border border-slate-600/50">
              <span className={`text-xs font-bold ${scoreStatus.color}`}>
                {consistencyScore.toFixed(1)}%
              </span>
            </div>
          </div>
        </div>

        {/* Scale markers */}
        <div className="flex justify-between text-xs text-slate-500 relative">
          <span className="absolute left-0">0%</span>
          <span className="absolute left-[10%] transform -translate-x-1/2">10%</span>
          <span className="absolute left-[20%] transform -translate-x-1/2">20%</span>
          <span className="absolute left-[30%] transform -translate-x-1/2">30%</span>
          <span className="absolute left-[50%] transform -translate-x-1/2">50%</span>
          <span className="absolute right-0">100%</span>
        </div>
      </div>

      {/* Score Interpretation */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-slate-800/30 rounded-xl p-4">
          <div className="flex items-center gap-3 mb-2">
            <TrendingUp className="w-5 h-5 text-green-400" />
            <span className="text-slate-300 font-medium text-sm">Profit Terbesar</span>
          </div>
          <p className="text-2xl font-bold text-green-400">${largestProfit.toFixed(2)}</p>
          <p className="text-slate-500 text-xs">Single best trade</p>
        </div>

        <div className="bg-slate-800/30 rounded-xl p-4">
          <div className="flex items-center gap-3 mb-2">
            <Award className="w-5 h-5 text-blue-400" />
            <span className="text-slate-300 font-medium text-sm">Total Profit</span>
          </div>
          <p className="text-2xl font-bold text-blue-400">${totalProfit.toFixed(2)}</p>
          <p className="text-slate-500 text-xs">All profitable trades</p>
        </div>
      </div>

      {/* Consistency Guide */}
      <div className="mt-6 bg-gradient-to-r from-slate-800/50 to-slate-700/30 rounded-xl p-4">
        <h4 className="text-white font-medium mb-3 text-sm">Panduan Consistency Score:</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <span className="text-slate-300">0-10%: Excellent (Sangat konsisten)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
            <span className="text-slate-300">11-20%: Good (Konsisten)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
            <span className="text-slate-300">21-30%: Average (Cukup konsisten)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
            <span className="text-slate-300">31-50%: Poor (Kurang konsisten)</span>
          </div>
        </div>
        <div className="mt-3 pt-3 border-t border-slate-600/30">
          <p className="text-slate-400 text-xs">
            💡 Semakin rendah persentase, semakin konsisten trading Anda. Score di bawah 20% menunjukkan trading yang sangat baik.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ConsistencyScoreChart;