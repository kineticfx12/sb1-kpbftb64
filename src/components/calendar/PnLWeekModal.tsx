import React from 'react';
import { X, Calendar, TrendingUp, TrendingDown, BarChart3, DollarSign, Target, Activity } from 'lucide-react';
import { WeeklyData, calendarUtils } from '../../utils/calendarUtils';

interface PnLWeekModalProps {
  isOpen: boolean;
  onClose: () => void;
  weekData: WeeklyData | null;
}

const PnLWeekModal: React.FC<PnLWeekModalProps> = ({ 
  isOpen, 
  onClose, 
  weekData 
}) => {
  if (!isOpen || !weekData) return null;

  // Process daily breakdown for the week
  const dailyBreakdown = weekData.trades.reduce((acc, trade) => {
    const date = trade.date;
    if (!acc[date]) {
      acc[date] = {
        date,
        pnl: 0,
        trades: 0,
        entries: []
      };
    }
    acc[date].pnl += trade.pnl_dollar;
    acc[date].trades += 1;
    acc[date].entries.push(trade);
    return acc;
  }, {} as Record<string, { date: string; pnl: number; trades: number; entries: any[] }>);

  const dailyData = Object.values(dailyBreakdown).sort((a, b) => 
    new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  // Calculate additional metrics
  const avgTradeSize = weekData.totalTrades > 0 
    ? weekData.trades.reduce((sum, trade) => sum + trade.pnl_dollar, 0) / weekData.totalTrades 
    : 0;

  const bestDay = dailyData.length > 0 ? Math.max(...dailyData.map(d => d.pnl)) : 0;
  const worstDay = dailyData.length > 0 ? Math.min(...dailyData.map(d => d.pnl)) : 0;

  // Strategy breakdown
  const strategyBreakdown = weekData.trades.reduce((acc, trade) => {
    if (!acc[trade.strategy]) {
      acc[trade.strategy] = { count: 0, pnl: 0 };
    }
    acc[trade.strategy].count += 1;
    acc[trade.strategy].pnl += trade.pnl_dollar;
    return acc;
  }, {} as Record<string, { count: number; pnl: number }>);

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900/95 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-3">
              <Calendar className="w-7 h-7 text-cyan-400" />
              {weekData.weekLabel} Detail
            </h2>
            <p className="text-slate-400">
              Periode: {calendarUtils.getDateRangeString(weekData.startDate, weekData.endDate)}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors duration-300"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Weekly Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className={`${weekData.totalPnL >= 0 ? 'bg-green-500/10 border-green-500/20' : 'bg-red-500/10 border-red-500/20'} border rounded-xl p-4`}>
            <div className="flex items-center gap-3 mb-2">
              <DollarSign className={`w-5 h-5 ${weekData.totalPnL >= 0 ? 'text-green-400' : 'text-red-400'}`} />
              <span className="text-slate-300 text-sm font-medium">Total P&L</span>
            </div>
            <p className={`text-2xl font-bold ${weekData.totalPnL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {calendarUtils.formatCurrency(weekData.totalPnL)}
            </p>
          </div>

          <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4">
            <div className="flex items-center gap-3 mb-2">
              <BarChart3 className="w-5 h-5 text-blue-400" />
              <span className="text-slate-300 text-sm font-medium">Total Trades</span>
            </div>
            <p className="text-2xl font-bold text-white">{weekData.totalTrades}</p>
          </div>

          <div className="bg-purple-500/10 border border-purple-500/20 rounded-xl p-4">
            <div className="flex items-center gap-3 mb-2">
              <Target className="w-5 h-5 text-purple-400" />
              <span className="text-slate-300 text-sm font-medium">Win Rate</span>
            </div>
            <p className="text-2xl font-bold text-purple-400">
              {calendarUtils.formatPercentage(weekData.winRate)}
            </p>
          </div>

          <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-xl p-4">
            <div className="flex items-center gap-3 mb-2">
              <Activity className="w-5 h-5 text-cyan-400" />
              <span className="text-slate-300 text-sm font-medium">Avg Lot</span>
            </div>
            <p className="text-2xl font-bold text-cyan-400">{weekData.avgLotSize.toFixed(2)}</p>
          </div>
        </div>

        {/* Daily Breakdown */}
        <div className="mb-8">
          <h3 className="text-lg font-bold text-white mb-4">Daily Breakdown</h3>
          <div className="bg-slate-800/30 rounded-xl overflow-hidden">
            <div className="grid grid-cols-4 gap-4 p-4 border-b border-slate-700/30 text-slate-400 text-sm font-medium">
              <span>Date</span>
              <span>Trades</span>
              <span>P&L</span>
              <span>Status</span>
            </div>
            {dailyData.length > 0 ? (
              dailyData.map((day, index) => (
                <div key={day.date} className="grid grid-cols-4 gap-4 p-4 border-b border-slate-700/30 hover:bg-slate-700/30 transition-colors duration-300">
                  <span className="text-slate-300">
                    {new Date(day.date).toLocaleDateString('id-ID', { 
                      weekday: 'short',
                      day: '2-digit',
                      month: '2-digit'
                    })}
                  </span>
                  <span className="text-white font-medium">{day.trades}</span>
                  <span className={`font-bold ${day.pnl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {calendarUtils.formatCurrency(day.pnl)}
                  </span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    day.pnl > 0 ? 'bg-green-500/20 text-green-400' :
                    day.pnl < 0 ? 'bg-red-500/20 text-red-400' :
                    'bg-yellow-500/20 text-yellow-400'
                  }`}>
                    {day.pnl > 0 ? 'Profit' : day.pnl < 0 ? 'Loss' : 'Breakeven'}
                  </span>
                </div>
              ))
            ) : (
              <div className="p-8 text-center">
                <Calendar className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                <p className="text-slate-400">Tidak ada trading di minggu ini</p>
              </div>
            )}
          </div>
        </div>

        {/* Strategy Breakdown */}
        {Object.keys(strategyBreakdown).length > 0 && (
          <div className="mb-8">
            <h3 className="text-lg font-bold text-white mb-4">Strategy Breakdown</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(strategyBreakdown).map(([strategy, data]) => (
                <div key={strategy} className="bg-slate-800/30 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-slate-300 font-medium">{strategy}</span>
                    <span className="text-slate-400 text-sm">{data.count} trades</span>
                  </div>
                  <p className={`text-lg font-bold ${data.pnl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {calendarUtils.formatCurrency(data.pnl)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Performance Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-slate-800/30 rounded-xl p-4">
            <h4 className="text-white font-medium mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-400" />
              Best & Worst Days
            </h4>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Best Day:</span>
                <span className="text-green-400 font-bold">{calendarUtils.formatCurrency(bestDay)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Worst Day:</span>
                <span className="text-red-400 font-bold">{calendarUtils.formatCurrency(Math.abs(worstDay))}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Avg Trade:</span>
                <span className={`font-bold ${avgTradeSize >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {calendarUtils.formatCurrency(avgTradeSize)}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-slate-800/30 rounded-xl p-4">
            <h4 className="text-white font-medium mb-4 flex items-center gap-2">
              <Target className="w-5 h-5 text-purple-400" />
              Win/Loss Breakdown
            </h4>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Winning Trades:</span>
                <span className="text-green-400 font-bold">{weekData.winTrades}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Losing Trades:</span>
                <span className="text-red-400 font-bold">{weekData.lossTrades}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Win Rate:</span>
                <span className="text-purple-400 font-bold">{calendarUtils.formatPercentage(weekData.winRate)}</span>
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

export default PnLWeekModal;