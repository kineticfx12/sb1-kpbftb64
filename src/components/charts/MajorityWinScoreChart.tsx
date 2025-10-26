import React from 'react';
import { Target, TrendingUp, TrendingDown, Award, BarChart3 } from 'lucide-react';
import { JournalEntry } from '../../lib/supabase';

interface MajorityWinScoreChartProps {
  entries: JournalEntry[];
  isLoading?: boolean;
}

const MajorityWinScoreChart: React.FC<MajorityWinScoreChartProps> = ({
  entries,
  isLoading = false
}) => {
  if (isLoading) {
    return (
      <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <Target className="w-5 h-5 text-cyan-400" />
          Majority Win Score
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

  // Calculate Majority Win Score
  const calculateMajorityWinScore = (trades: JournalEntry[]) => {
    if (!trades || trades.length === 0) {
      return {
        majorityWinScore: 0,
        totalWinTrades: 0,
        totalLossTrades: 0,
        winsLargerThanLosses: 0,
        avgWinAmount: 0,
        avgLossAmount: 0,
        largestLoss: 0,
        breakdown: []
      };
    }

    const winTrades = trades.filter(trade => trade.pnl_dollar > 0);
    const lossTrades = trades.filter(trade => trade.pnl_dollar < 0);
    
    const totalWinTrades = winTrades.length;
    const totalLossTrades = lossTrades.length;
    
    if (totalWinTrades === 0 || totalLossTrades === 0) {
      return {
        majorityWinScore: totalWinTrades > 0 ? 100 : 0,
        totalWinTrades,
        totalLossTrades,
        winsLargerThanLosses: totalWinTrades,
        avgWinAmount: winTrades.reduce((sum, t) => sum + t.pnl_dollar, 0) / Math.max(totalWinTrades, 1),
        avgLossAmount: Math.abs(lossTrades.reduce((sum, t) => sum + t.pnl_dollar, 0)) / Math.max(totalLossTrades, 1),
        largestLoss: 0,
        breakdown: []
      };
    }

    // Calculate average loss amount (absolute value)
    const avgLossAmount = Math.abs(lossTrades.reduce((sum, trade) => sum + trade.pnl_dollar, 0)) / totalLossTrades;
    const avgWinAmount = winTrades.reduce((sum, trade) => sum + trade.pnl_dollar, 0) / totalWinTrades;
    
    // Find largest loss (absolute value)
    const largestLoss = Math.abs(Math.min(...lossTrades.map(trade => trade.pnl_dollar)));
    
    // Count wins that are larger than the largest loss
    const winsLargerThanLosses = winTrades.filter(trade => trade.pnl_dollar > largestLoss).length;
    
    // Calculate Majority Win Score: (Wins larger than largest loss / Total win trades) * 100
    const majorityWinScore = totalWinTrades > 0 ? (winsLargerThanLosses / totalWinTrades) * 100 : 0;

    // Create breakdown for visualization
    const breakdown = [
      { label: 'Wins &gt; Largest Loss', count: winsLargerThanLosses, color: '#10b981' },
      { label: 'Wins &le; Largest Loss', count: totalWinTrades - winsLargerThanLosses, color: '#f59e0b' },
      { label: 'Loss Trades', count: totalLossTrades, color: '#ef4444' }
    ];

    return {
      majorityWinScore,
      totalWinTrades,
      totalLossTrades,
      winsLargerThanLosses,
      avgWinAmount,
      avgLossAmount,
      largestLoss,
      breakdown
    };
  };

  const scoreData = calculateMajorityWinScore(entries);

  // Determine score status and color
  const getScoreStatus = (score: number) => {
    if (score >= 80) return { status: 'Excellent', color: 'text-green-400', bgColor: 'bg-green-500', description: 'Dominasi win sangat kuat' };
    if (score >= 60) return { status: 'Good', color: 'text-blue-400', bgColor: 'bg-blue-500', description: 'Dominasi win yang baik' };
    if (score >= 40) return { status: 'Average', color: 'text-yellow-400', bgColor: 'bg-yellow-500', description: 'Dominasi win cukup' };
    if (score >= 20) return { status: 'Poor', color: 'text-orange-400', bgColor: 'bg-orange-500', description: 'Dominasi win lemah' };
    return { status: 'Very Poor', color: 'text-red-400', bgColor: 'bg-red-500', description: 'Tidak ada dominasi win' };
  };

  const scoreStatus = getScoreStatus(scoreData.majorityWinScore);

  if (entries.length === 0) {
    return (
      <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <Target className="w-5 h-5 text-cyan-400" />
          Majority Win Score
        </h3>
        <div className="h-32 flex items-center justify-center">
          <div className="text-center">
            <BarChart3 className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <p className="text-slate-400">Belum ada data trading</p>
            <p className="text-slate-500 text-sm">Tambahkan entry trading untuk melihat majority win score</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6 hover:border-purple-400/30 transition-all duration-300">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <Target className="w-5 h-5 text-cyan-400" />
          Majority Win Score
        </h3>
        <div className="text-right">
          <p className={`text-2xl font-bold ${scoreStatus.color}`}>
            {scoreData.majorityWinScore.toFixed(1)}%
          </p>
          <p className="text-slate-400 text-sm">{scoreStatus.status}</p>
        </div>
      </div>

      {/* Formula Display */}
      <div className="bg-slate-800/30 rounded-xl p-4 mb-6">
        <div className="text-center">
          <p className="text-slate-400 text-sm mb-2">Formula:</p>
          <div className="text-white font-mono text-sm">
            <span className="text-green-400">{scoreData.winsLargerThanLosses}</span>
            <span className="text-slate-400"> (Wins &gt; ${scoreData.largestLoss.toFixed(2)}) ÷ </span>
            <span className="text-blue-400">{scoreData.totalWinTrades}</span>
            <span className="text-slate-400"> (Total Wins) × 100 = </span>
            <span className={`font-bold ${scoreStatus.color}`}>{scoreData.majorityWinScore.toFixed(1)}%</span>
          </div>
          <p className="text-slate-500 text-xs mt-2">
            Wins Lebih Besar Dari Loss Terbesar ÷ Total Win Trades × 100
          </p>
        </div>
      </div>

      {/* Horizontal Progress Bar */}
      <div className="space-y-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-400">Majority Win Level</span>
          <span className={`font-medium ${scoreStatus.color}`}>{scoreStatus.description}</span>
        </div>
        
        {/* Main Progress Bar */}
        <div className="relative">
          <div className="w-full bg-slate-700/50 rounded-full h-6 overflow-hidden">
            <div 
              className={`h-6 ${scoreStatus.bgColor} rounded-full transition-all duration-1000 ease-out relative overflow-hidden`}
              style={{ width: `${Math.min(scoreData.majorityWinScore, 100)}%` }}
            >
              {/* Animated shine effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer"></div>
            </div>
          </div>
          
          {/* Score indicator */}
          <div 
            className="absolute top-0 h-6 w-1 bg-white/80 rounded-full shadow-lg"
            style={{ left: `${Math.min(scoreData.majorityWinScore, 100)}%`, transform: 'translateX(-50%)' }}
          >
            <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-slate-900/90 backdrop-blur-sm rounded-lg px-2 py-1 border border-slate-600/50">
              <span className={`text-xs font-bold ${scoreStatus.color}`}>
                {scoreData.majorityWinScore.toFixed(1)}%
              </span>
            </div>
          </div>
        </div>

        {/* Scale markers */}
        <div className="flex justify-between text-xs text-slate-500 relative">
          <span className="absolute left-0">0%</span>
          <span className="absolute left-[20%] transform -translate-x-1/2">20%</span>
          <span className="absolute left-[40%] transform -translate-x-1/2">40%</span>
          <span className="absolute left-[60%] transform -translate-x-1/2">60%</span>
          <span className="absolute left-[80%] transform -translate-x-1/2">80%</span>
          <span className="absolute right-0">100%</span>
        </div>
      </div>

      {/* Breakdown Statistics */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-4">
          <div className="flex items-center gap-3 mb-2">
            <TrendingUp className="w-5 h-5 text-green-400" />
            <span className="text-slate-300 font-medium text-sm">Wins &gt; Loss Terbesar</span>
          </div>
          <p className="text-2xl font-bold text-green-400">{scoreData.winsLargerThanLosses}</p>
          <p className="text-slate-500 text-xs">dari {scoreData.totalWinTrades} win trades</p>
        </div>

        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4">
          <div className="flex items-center gap-3 mb-2">
            <TrendingDown className="w-5 h-5 text-red-400" />
            <span className="text-slate-300 font-medium text-sm">Loss Terbesar</span>
          </div>
          <p className="text-2xl font-bold text-red-400">${scoreData.largestLoss.toFixed(2)}</p>
          <p className="text-slate-500 text-xs">Benchmark comparison</p>
        </div>

        <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4">
          <div className="flex items-center gap-3 mb-2">
            <Award className="w-5 h-5 text-blue-400" />
            <span className="text-slate-300 font-medium text-sm">Avg Win Amount</span>
          </div>
          <p className="text-2xl font-bold text-blue-400">${scoreData.avgWinAmount.toFixed(2)}</p>
          <p className="text-slate-500 text-xs">Average winning trade</p>
        </div>
      </div>

      {/* Trade Breakdown Visualization */}
      <div className="mt-6 bg-slate-800/30 rounded-xl p-4">
        <h4 className="text-white font-medium mb-4 text-sm">Trade Breakdown Analysis</h4>
        <div className="space-y-3">
          {scoreData.breakdown.map((item, index) => {
            const percentage = scoreData.totalWinTrades + scoreData.totalLossTrades > 0 
              ? (item.count / (scoreData.totalWinTrades + scoreData.totalLossTrades)) * 100 
              : 0;
            
            return (
              <div key={index} className="flex items-center gap-3">
                <div className="w-4 h-4 rounded-full" style={{ backgroundColor: item.color }}></div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-slate-300 text-sm font-medium">{item.label}</span>
                    <span className="text-white font-bold">{item.count}</span>
                  </div>
                  <div className="w-full bg-slate-700/50 rounded-full h-2">
                    <div 
                      className="h-2 rounded-full transition-all duration-500"
                      style={{ 
                        backgroundColor: item.color,
                        width: `${percentage}%`
                      }}
                    />
                  </div>
                </div>
                <span className="text-slate-400 text-xs">{percentage.toFixed(1)}%</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Score Interpretation Guide */}
      <div className="mt-6 bg-gradient-to-r from-slate-800/50 to-slate-700/30 rounded-xl p-4">
        <h4 className="text-white font-medium mb-3 text-sm">Panduan Majority Win Score:</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <span className="text-slate-300">80-100%: Excellent (Dominasi win sangat kuat)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
            <span className="text-slate-300">60-79%: Good (Dominasi win yang baik)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
            <span className="text-slate-300">40-59%: Average (Dominasi win cukup)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
            <span className="text-slate-300">20-39%: Poor (Dominasi win lemah)</span>
          </div>
        </div>
        <div className="mt-3 pt-3 border-t border-slate-600/30">
          <p className="text-slate-400 text-xs">
            💡 Score tinggi menunjukkan sebagian besar win trades Anda lebih besar dari loss terbesar, 
            indikator trading yang konsisten dan terukur.
          </p>
        </div>
      </div>
    </div>
  );
};

export default MajorityWinScoreChart;