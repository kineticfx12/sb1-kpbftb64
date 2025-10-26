import React from 'react';
import { Clock, ExternalLink, TrendingUp, TrendingDown, BarChart3 } from 'lucide-react';
import { RecentTradeData } from '../../utils/dashboardUtils';

interface RecentTradesProps {
  trades: RecentTradeData[];
  isLoading?: boolean;
}

const RecentTrades: React.FC<RecentTradesProps> = ({ trades, isLoading = false }) => {
  if (isLoading) {
    return (
      <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6">
        <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
          <Clock className="w-6 h-6 text-cyan-400" />
          Recent Trades
        </h2>
        <div className="space-y-4">
          {[...Array(8)].map((_, index) => (
            <div key={index} className="flex items-center gap-4 p-3 bg-slate-800/30 rounded-xl animate-pulse">
              <div className="w-2 h-2 bg-slate-700 rounded-full"></div>
              <div className="flex-1">
                <div className="h-4 bg-slate-700 rounded mb-2"></div>
                <div className="h-3 bg-slate-700 rounded"></div>
              </div>
              <div className="h-4 w-16 bg-slate-700 rounded"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6 hover:border-cyan-400/30 transition-all duration-300 animate-slide-up" style={{ animationDelay: '0.4s' }}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Clock className="w-6 h-6 text-cyan-400" />
          Recent Trades
        </h2>
        <div className="flex items-center gap-4">
          <button className="text-cyan-400 font-medium border-b-2 border-cyan-400 pb-1 text-sm">
            Recent trades
          </button>
          <button className="text-slate-400 font-medium pb-1 hover:text-white transition-colors duration-300 text-sm">
            Open positions
          </button>
        </div>
      </div>
      
      {trades.length === 0 ? (
        <div className="text-center py-12">
          <BarChart3 className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400 text-lg mb-2">Belum ada trading data</p>
          <p className="text-slate-500">Tambahkan entry trading untuk melihat recent trades</p>
        </div>
      ) : (
        <div className="space-y-2">
          {/* Table Header */}
          <div className="grid grid-cols-4 gap-4 text-slate-400 text-sm font-medium pb-3 border-b border-slate-700/30">
            <span>Close Date</span>
            <span>Symbol</span>
            <span>Entry</span>
            <span className="text-right">Net P&L</span>
          </div>
          
          {/* Recent Trades Data */}
          {trades.slice(0, 10).map((trade, index) => (
            <div 
              key={trade.id} 
              className="grid grid-cols-4 gap-4 py-3 hover:bg-slate-800/30 rounded-xl px-3 transition-all duration-300 group animate-fade-in"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <div className="flex items-center gap-3">
                <div className={`w-2 h-2 rounded-full ${
                  trade.pnl >= 0 ? 'bg-green-400' : 'bg-red-400'
                } group-hover:animate-pulse`}></div>
                <span className="text-slate-300 text-sm">
                  {new Date(trade.date).toLocaleDateString('id-ID', { 
                    month: '2-digit', 
                    day: '2-digit', 
                    year: 'numeric' 
                  })}
                </span>
              </div>
              
              <div className="flex items-center gap-2">
                <span className="text-white font-medium text-sm">{trade.symbol}</span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  trade.entry === 'Buy' 
                    ? 'bg-green-500/20 text-green-400' 
                    : 'bg-red-500/20 text-red-400'
                }`}>
                  {trade.entry}
                </span>
              </div>
              
              <div className="flex items-center">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  trade.status === 'TP' || trade.status === 'CP' 
                    ? 'bg-green-500/20 text-green-400' 
                    : trade.status === 'SL' || trade.status === 'CL'
                    ? 'bg-red-500/20 text-red-400'
                    : 'bg-yellow-500/20 text-yellow-400'
                }`}>
                  {trade.status}
                </span>
              </div>
              
              <div className="text-right">
                <div className={`font-bold text-sm ${
                  trade.pnl >= 0 ? 'text-green-400' : 'text-red-400'
                }`}>
                  ${trade.pnl >= 0 ? '+' : ''}${trade.pnl.toFixed(2)}
                </div>
                <div className={`text-xs ${
                  trade.pips >= 0 ? 'text-green-300' : 'text-red-300'
                }`}>
                  {trade.pips > 0 ? '+' : ''}{trade.pips.toFixed(1)} pips
                </div>
              </div>
            </div>
          ))}
          
          {/* Show More Button */}
          {trades.length > 10 && (
            <div className="text-center pt-4">
              <button className="text-cyan-400 hover:text-cyan-300 text-sm font-medium transition-colors duration-300">
                View All Trades ({trades.length})
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default RecentTrades;