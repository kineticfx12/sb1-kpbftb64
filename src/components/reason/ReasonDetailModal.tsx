import React from 'react';
import { X, Calendar, TrendingUp, TrendingDown, BarChart3, DollarSign, Target, Brain, ExternalLink } from 'lucide-react';
import { ReasonData, EmotionData, reasonUtils } from '../../utils/reasonUtils';
import { JournalEntry } from '../../lib/supabase';

interface ReasonDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  reasonData?: ReasonData | null;
  emotionData?: EmotionData | null;
  type: 'reason' | 'emotion';
}

const ReasonDetailModal: React.FC<ReasonDetailModalProps> = ({
  isOpen,
  onClose,
  reasonData,
  emotionData,
  type
}) => {
  if (!isOpen || (!reasonData && !emotionData)) return null;

  const data = reasonData || emotionData;
  const trades = data?.trades || [];
  const title = type === 'reason' 
    ? `Reason: ${reasonData?.reason}` 
    : `Emotion: ${emotionData?.emotion}`;

  // Sort trades by date (newest first)
  const sortedTrades = [...trades].sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  // Calculate statistics
  const totalPnL = trades.reduce((sum, trade) => sum + trade.pnl_dollar, 0);
  const winTrades = trades.filter(trade => trade.pnl_dollar > 0);
  const lossTrades = trades.filter(trade => trade.pnl_dollar < 0);
  const avgPnL = trades.length > 0 ? totalPnL / trades.length : 0;
  const winRate = trades.length > 0 ? (winTrades.length / trades.length) * 100 : 0;
  const bestTrade = trades.length > 0 ? Math.max(...trades.map(t => t.pnl_dollar)) : 0;
  const worstTrade = trades.length > 0 ? Math.min(...trades.map(t => t.pnl_dollar)) : 0;

  // Strategy breakdown
  const strategyBreakdown = trades.reduce((acc, trade) => {
    if (!acc[trade.strategy]) {
      acc[trade.strategy] = { count: 0, pnl: 0 };
    }
    acc[trade.strategy].count += 1;
    acc[trade.strategy].pnl += trade.pnl_dollar;
    return acc;
  }, {} as Record<string, { count: number; pnl: number }>);

  // Symbol breakdown
  const symbolBreakdown = trades.reduce((acc, trade) => {
    if (!acc[trade.pair_currency]) {
      acc[trade.pair_currency] = { count: 0, pnl: 0 };
    }
    acc[trade.pair_currency].count += 1;
    acc[trade.pair_currency].pnl += trade.pnl_dollar;
    return acc;
  }, {} as Record<string, { count: number; pnl: number }>);

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900/95 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6 max-w-6xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-3">
              {type === 'reason' ? (
                <Brain className="w-7 h-7 text-cyan-400" />
              ) : (
                <div className="text-2xl">
                  {emotionData?.emotion === 'confident' ? '😎' :
                   emotionData?.emotion === 'fearful' ? '😰' :
                   emotionData?.emotion === 'greedy' ? '🤑' :
                   emotionData?.emotion === 'patient' ? '😌' :
                   emotionData?.emotion === 'excited' ? '🤩' :
                   emotionData?.emotion === 'frustrated' ? '😤' :
                   emotionData?.emotion === 'disciplined' ? '🧘' :
                   emotionData?.emotion === 'impulsive' ? '🤯' :
                   '😐'}
                </div>
              )}
              {title}
            </h2>
            <p className="text-slate-400">
              {trades.length} trades • Total P&L: {reasonUtils.formatCurrency(totalPnL)}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors duration-300"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Summary Statistics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className={`${totalPnL >= 0 ? 'bg-green-500/10 border-green-500/20' : 'bg-red-500/10 border-red-500/20'} border rounded-xl p-4`}>
            <div className="flex items-center gap-3 mb-2">
              <DollarSign className={`w-5 h-5 ${totalPnL >= 0 ? 'text-green-400' : 'text-red-400'}`} />
              <span className="text-slate-300 text-sm font-medium">Total P&L</span>
            </div>
            <p className={`text-2xl font-bold ${totalPnL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {reasonUtils.formatCurrency(totalPnL)}
            </p>
          </div>

          <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4">
            <div className="flex items-center gap-3 mb-2">
              <BarChart3 className="w-5 h-5 text-blue-400" />
              <span className="text-slate-300 text-sm font-medium">Avg P&L</span>
            </div>
            <p className={`text-2xl font-bold ${avgPnL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {reasonUtils.formatCurrency(avgPnL)}
            </p>
          </div>

          <div className="bg-purple-500/10 border border-purple-500/20 rounded-xl p-4">
            <div className="flex items-center gap-3 mb-2">
              <Target className="w-5 h-5 text-purple-400" />
              <span className="text-slate-300 text-sm font-medium">Win Rate</span>
            </div>
            <p className="text-2xl font-bold text-purple-400">
              {reasonUtils.formatPercentage(winRate)}
            </p>
          </div>

          <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-xl p-4">
            <div className="flex items-center gap-3 mb-2">
              <Calendar className="w-5 h-5 text-cyan-400" />
              <span className="text-slate-300 text-sm font-medium">Total Trades</span>
            </div>
            <p className="text-2xl font-bold text-cyan-400">{trades.length}</p>
          </div>
        </div>

        {/* Breakdown Analysis */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Strategy Breakdown */}
          <div className="bg-slate-800/30 rounded-xl p-4">
            <h4 className="text-white font-medium mb-4">Strategy Breakdown</h4>
            <div className="space-y-3">
              {Object.entries(strategyBreakdown).map(([strategy, data]) => (
                <div key={strategy} className="flex items-center justify-between">
                  <div>
                    <span className="text-slate-300 font-medium">{strategy}</span>
                    <span className="text-slate-500 text-sm ml-2">({data.count} trades)</span>
                  </div>
                  <span className={`font-bold ${data.pnl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {reasonUtils.formatCurrency(data.pnl)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Symbol Breakdown */}
          <div className="bg-slate-800/30 rounded-xl p-4">
            <h4 className="text-white font-medium mb-4">Symbol Breakdown</h4>
            <div className="space-y-3">
              {Object.entries(symbolBreakdown).slice(0, 5).map(([symbol, data]) => (
                <div key={symbol} className="flex items-center justify-between">
                  <div>
                    <span className="text-slate-300 font-medium">{symbol}</span>
                    <span className="text-slate-500 text-sm ml-2">({data.count} trades)</span>
                  </div>
                  <span className={`font-bold ${data.pnl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {reasonUtils.formatCurrency(data.pnl)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Trades */}
        <div className="bg-slate-800/30 rounded-xl overflow-hidden">
          <div className="p-4 border-b border-slate-700/30">
            <h4 className="text-white font-medium">Recent Trades</h4>
          </div>
          
          <div className="max-h-64 overflow-y-auto">
            {sortedTrades.slice(0, 10).map((trade, index) => (
              <div key={trade.id} className="flex items-center justify-between p-4 border-b border-slate-700/30 hover:bg-slate-700/30 transition-colors duration-300">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <span className="text-white font-medium">{trade.pair_currency}</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      trade.entry === 'Buy' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                    }`}>
                      {trade.entry}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      trade.status === 'TP' || trade.status === 'CP' ? 'bg-green-500/20 text-green-400' :
                      trade.status === 'SL' || trade.status === 'CL' ? 'bg-red-500/20 text-red-400' :
                      'bg-yellow-500/20 text-yellow-400'
                    }`}>
                      {trade.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-slate-400">
                    <span>{new Date(trade.date).toLocaleDateString('id-ID')}</span>
                    <span>Lot: {trade.lot_size}</span>
                    <span>{trade.strategy}</span>
                  </div>
                  {/* Chart Link */}
                  <div className="mt-2">
                    {trade.link ? (
                      <a
                        href={trade.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 hover:text-blue-300 px-2 py-1 rounded-lg text-xs font-medium transition-all duration-300"
                      >
                        <ExternalLink className="w-3 h-3" />
                        View Chart
                      </a>
                    ) : (
                      <span className="text-slate-500 text-xs italic">No Chart Provided</span>
                    )}
                  </div>
                </div>
                
                <div className="text-right">
                  <div className={`text-lg font-bold ${trade.pnl_dollar >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    ${trade.pnl_dollar >= 0 ? '+' : ''}${trade.pnl_dollar.toFixed(2)}
                  </div>
                  <div className={`text-xs ${trade.pnl_pips >= 0 ? 'text-green-300' : 'text-red-300'}`}>
                    {trade.pnl_pips > 0 ? '+' : ''}{trade.pnl_pips.toFixed(1)} pips
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Performance Insights */}
        <div className="mt-6 bg-gradient-to-r from-slate-800/50 to-slate-700/30 rounded-xl p-4">
          <h4 className="text-white font-medium mb-3">Performance Insights</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-400">Best Trade:</span>
                <span className="text-green-400 font-bold">{reasonUtils.formatCurrency(bestTrade)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Worst Trade:</span>
                <span className="text-red-400 font-bold">{reasonUtils.formatCurrency(worstTrade)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Win/Loss Ratio:</span>
                <span className="text-cyan-400 font-bold">{winTrades.length}/{lossTrades.length}</span>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-400">Avg Lot Size:</span>
                <span className="text-white font-bold">
                  {trades.length > 0 ? (trades.reduce((sum, t) => sum + t.lot_size, 0) / trades.length).toFixed(2) : '0.00'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Total Pips:</span>
                <span className={`font-bold ${trades.reduce((sum, t) => sum + t.pnl_pips, 0) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {trades.reduce((sum, t) => sum + t.pnl_pips, 0).toFixed(1)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Date Range:</span>
                <span className="text-white font-bold">
                  {trades.length > 0 ? `${trades.length} days` : 'N/A'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Close Button */}
        <div className="flex justify-center mt-8">
          <button
            onClick={onClose}
            className="bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-white px-8 py-3 rounded-xl font-medium transition-all duration-300 hover:scale-105"
          >
            Tutup Detail
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReasonDetailModal;