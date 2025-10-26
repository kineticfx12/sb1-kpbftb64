import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, DollarSign, BarChart3, Calendar, Target, Activity, Award } from 'lucide-react';
import { journalService, JournalEntry } from '../../lib/supabase';
import { chartUtils } from '../../utils/chartUtils';

interface OverviewDashboardProps {
  selectedAccountId: string;
}

const OverviewDashboard: React.FC<OverviewDashboardProps> = ({ selectedAccountId }) => {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    totalPnL: 0,
    totalTrades: 0,
    winRate: 0,
    profitFactor: 0,
    avgWinningTrade: 0,
    avgLosingTrade: 0,
    bestMonth: 0,
    worstMonth: 0,
    avgMonthlyPnL: 0,
    totalPips: 0,
    winningTrades: 0,
    losingTrades: 0,
    maxDrawdown: 0,
    currentBalance: 0
  });

  useEffect(() => {
    if (selectedAccountId) {
      loadTradingData();
    }
  }, [selectedAccountId]);

  const loadTradingData = async () => {
    if (!selectedAccountId) return;
    
    setIsLoading(true);
    try {
      const result = await journalService.getAccountEntries(selectedAccountId);
      
      if (result.success && result.entries) {
        setEntries(result.entries);
        calculateOverviewStats(result.entries);
      }
    } catch (error) {
      console.error('Error loading trading data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const calculateOverviewStats = (data: JournalEntry[]) => {
    if (data.length === 0) return;

    const winningTrades = data.filter(entry => entry.pnl_dollar > 0);
    const losingTrades = data.filter(entry => entry.pnl_dollar < 0);
    
    const totalPnL = data.reduce((sum, entry) => sum + entry.pnl_dollar, 0);
    const totalTrades = data.length;
    const winRate = totalTrades > 0 ? (winningTrades.length / totalTrades) * 100 : 0;
    const totalPips = data.reduce((sum, entry) => sum + entry.pnl_pips, 0);
    
    const avgWinningTrade = winningTrades.length > 0 ? 
      winningTrades.reduce((sum, entry) => sum + entry.pnl_dollar, 0) / winningTrades.length : 0;
    const avgLosingTrade = losingTrades.length > 0 ? 
      Math.abs(losingTrades.reduce((sum, entry) => sum + entry.pnl_dollar, 0)) / losingTrades.length : 0;
    
    const profitFactor = avgLosingTrade > 0 ? 
      (avgWinningTrade * winningTrades.length) / (avgLosingTrade * losingTrades.length) : 0;

    // Calculate monthly stats
    const monthlyData = chartUtils.processMonthlyData(data);
    const bestMonth = monthlyData.length > 0 ? Math.max(...monthlyData.map(m => m.pnl)) : 0;
    const worstMonth = monthlyData.length > 0 ? Math.min(...monthlyData.map(m => m.pnl)) : 0;
    const avgMonthlyPnL = monthlyData.length > 0 ? 
      monthlyData.reduce((sum, m) => sum + m.pnl, 0) / monthlyData.length : 0;

    // Calculate drawdown
    const drawdownData = chartUtils.processDrawdownData(data);
    const maxDrawdown = drawdownData.length > 0 ? Math.max(...drawdownData.map(d => d.drawdown)) : 0;
    
    // Current balance (latest entry)
    const latestEntry = data.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
    const currentBalance = latestEntry?.current_balance || 0;

    setStats({
      totalPnL,
      totalTrades,
      winRate,
      profitFactor,
      avgWinningTrade,
      avgLosingTrade,
      bestMonth,
      worstMonth,
      avgMonthlyPnL,
      totalPips,
      winningTrades: winningTrades.length,
      losingTrades: losingTrades.length,
      maxDrawdown,
      currentBalance
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-400">Loading Data...</p>
        </div>
      </div>
    );
  }

  if (!selectedAccountId) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <BarChart3 className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400 text-lg mb-2">Pilih akun trading terlebih dahulu</p>
          <p className="text-slate-500">Gunakan dropdown di sidebar untuk memilih akun</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold text-white mb-2">Overview Dashboard</h2>
        <p className="text-slate-400">Ringkasan performa trading Anda</p>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total P&L */}
        <div className="group bg-gradient-to-br from-slate-900/80 to-slate-800/60 backdrop-blur-sm border border-slate-600/40 rounded-2xl p-6 hover:border-cyan-400/50 transition-all duration-300 hover:shadow-lg hover:shadow-cyan-500/20 animate-slide-up">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-r from-cyan-500 to-cyan-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
              <DollarSign className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-slate-400 text-sm font-medium">Total P&L</p>
              <p className={`text-2xl font-bold ${stats.totalPnL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                ${stats.totalPnL.toFixed(2)}
              </p>
              <p className="text-slate-500 text-xs">{stats.totalTrades} total trades</p>
            </div>
          </div>
        </div>

        {/* Win Rate */}
        <div className="group bg-gradient-to-br from-slate-900/80 to-slate-800/60 backdrop-blur-sm border border-slate-600/40 rounded-2xl p-6 hover:border-green-400/50 transition-all duration-300 hover:shadow-lg hover:shadow-green-500/20 animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-green-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-slate-400 text-sm font-medium">Win Rate</p>
              <p className="text-2xl font-bold text-white">{stats.winRate.toFixed(1)}%</p>
              <p className="text-green-400 text-xs">{stats.winningTrades}W / {stats.losingTrades}L</p>
            </div>
          </div>
        </div>

        {/* Profit Factor */}
        <div className="group bg-gradient-to-br from-slate-900/80 to-slate-800/60 backdrop-blur-sm border border-slate-600/40 rounded-2xl p-6 hover:border-purple-400/50 transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/20 animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
              <Target className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-slate-400 text-sm font-medium">Profit Factor</p>
              <p className="text-2xl font-bold text-white">{stats.profitFactor.toFixed(2)}</p>
              <p className="text-purple-400 text-xs">Risk efficiency</p>
            </div>
          </div>
        </div>

        {/* Current Balance */}
        <div className="group bg-gradient-to-br from-slate-900/80 to-slate-800/60 backdrop-blur-sm border border-slate-600/40 rounded-2xl p-6 hover:border-blue-400/50 transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/20 animate-slide-up" style={{ animationDelay: '0.3s' }}>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
              <Activity className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-slate-400 text-sm font-medium">Current Balance</p>
              <p className="text-2xl font-bold text-white">${stats.currentBalance.toFixed(2)}</p>
              <p className="text-blue-400 text-xs">Latest balance</p>
            </div>
          </div>
        </div>
      </div>

      {/* Performance Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Best Month */}
        <div className="bg-gradient-to-br from-green-500/10 to-green-600/5 backdrop-blur-sm border border-green-500/20 rounded-2xl p-6 hover:border-green-400/30 transition-all duration-300 animate-slide-up" style={{ animationDelay: '0.4s' }}>
          <div className="flex items-center gap-3 mb-3">
            <Award className="w-8 h-8 text-green-400" />
            <div>
              <h3 className="text-green-400 font-medium">Best Month</h3>
              <p className="text-2xl font-bold text-white">${stats.bestMonth.toFixed(2)}</p>
            </div>
          </div>
          <p className="text-slate-400 text-sm">Performa bulanan terbaik</p>
        </div>

        {/* Average Win */}
        <div className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 backdrop-blur-sm border border-blue-500/20 rounded-2xl p-6 hover:border-blue-400/30 transition-all duration-300 animate-slide-up" style={{ animationDelay: '0.5s' }}>
          <div className="flex items-center gap-3 mb-3">
            <TrendingUp className="w-8 h-8 text-blue-400" />
            <div>
              <h3 className="text-blue-400 font-medium">Avg Win Trade</h3>
              <p className="text-2xl font-bold text-white">${stats.avgWinningTrade.toFixed(2)}</p>
            </div>
          </div>
          <p className="text-slate-400 text-sm">Rata-rata profit per trade</p>
        </div>

        {/* Average Loss */}
        <div className="bg-gradient-to-br from-red-500/10 to-red-600/5 backdrop-blur-sm border border-red-500/20 rounded-2xl p-6 hover:border-red-400/30 transition-all duration-300 animate-slide-up" style={{ animationDelay: '0.6s' }}>
          <div className="flex items-center gap-3 mb-3">
            <TrendingDown className="w-8 h-8 text-red-400" />
            <div>
              <h3 className="text-red-400 font-medium">Avg Loss Trade</h3>
              <p className="text-2xl font-bold text-white">${stats.avgLosingTrade.toFixed(2)}</p>
            </div>
          </div>
          <p className="text-slate-400 text-sm">Rata-rata loss per trade</p>
        </div>

        {/* Max Drawdown */}
        <div className="bg-gradient-to-br from-yellow-500/10 to-yellow-600/5 backdrop-blur-sm border border-yellow-500/20 rounded-2xl p-6 hover:border-yellow-400/30 transition-all duration-300 animate-slide-up" style={{ animationDelay: '0.7s' }}>
          <div className="flex items-center gap-3 mb-3">
            <BarChart3 className="w-8 h-8 text-yellow-400" />
            <div>
              <h3 className="text-yellow-400 font-medium">Max Drawdown</h3>
              <p className="text-2xl font-bold text-white">${stats.maxDrawdown.toFixed(2)}</p>
            </div>
          </div>
          <p className="text-slate-400 text-sm">Penurunan maksimum</p>
        </div>
      </div>

      {/* Quick Performance Chart */}
      <div className="bg-gradient-to-br from-slate-900/80 to-slate-800/60 backdrop-blur-sm border border-slate-600/40 rounded-2xl p-6 hover:border-cyan-400/50 transition-all duration-300 animate-slide-up" style={{ animationDelay: '0.8s' }}>
        <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-cyan-400" />
          Quick Performance Overview
        </h3>
        
        <div className="h-64 relative">
          {entries.length > 1 ? (
            <svg className="w-full h-full" viewBox="0 0 800 200">
              <defs>
                <linearGradient id="overviewGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.4"/>
                  <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.1"/>
                </linearGradient>
                <filter id="overviewGlow" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                  <feMerge> 
                    <feMergeNode in="coloredBlur"/>
                    <feMergeNode in="SourceGraphic"/>
                  </feMerge>
                </filter>
              </defs>
              
              {/* Grid lines */}
              {[-1000, -500, 0, 500, 1000].map((value, index) => {
                const y = 100 + (value / 1000) * -80;
                return (
                  <g key={value}>
                    <line x1="0" y1={y} x2="800" y2={y} stroke="#374151" strokeWidth="0.5" opacity="0.3" />
                    <text x="10" y={y - 5} fill="#6b7280" fontSize="12">${value}</text>
                  </g>
                );
              })}
              
              {(() => {
                const cumulativeData = chartUtils.processCumulativePnLData(entries);
                if (cumulativeData.length === 0) return null;
                
                const minValue = Math.min(...cumulativeData.map(d => d.cumulative || 0));
                const maxValue = Math.max(...cumulativeData.map(d => d.cumulative || 0));
                const range = Math.max(maxValue - minValue, 1);
                
                const points = cumulativeData.map((data, index) => {
                  const x = (index / (cumulativeData.length - 1)) * 780 + 10;
                  const y = 180 - (((data.cumulative || 0) - minValue) / range) * 160;
                  return { x, y, data };
                });
                
                return (
                  <>
                    {/* Area fill */}
                    <path
                      d={`M ${points[0].x} 180 ${points.map(p => `L ${p.x} ${p.y}`).join(' ')} L ${points[points.length - 1].x} 180 Z`}
                      fill="url(#overviewGradient)"
                    />
                    
                    {/* Main line */}
                    <path
                      d={`M ${points.map(p => `${p.x} ${p.y}`).join(' L ')}`}
                      fill="none"
                      stroke="#06b6d4"
                      strokeWidth="3"
                      filter="url(#overviewGlow)"
                    />
                    
                    {/* Data points */}
                    {points.map((point, index) => (
                      <circle
                        key={index}
                        cx={point.x}
                        cy={point.y}
                        r="4"
                        fill="#06b6d4"
                        stroke="#ffffff"
                        strokeWidth="2"
                        className="hover:r-6 transition-all duration-300 cursor-pointer"
                      >
                        <title>
                          {`Tanggal: ${new Date(point.data.date).toLocaleDateString('id-ID')}
Kumulatif P&L: $${(point.data.cumulative || 0).toFixed(2)}
Daily P&L: $${point.data.value.toFixed(2)}`}
                        </title>
                      </circle>
                    ))}
                  </>
                );
              })()}
            </svg>
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <BarChart3 className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                <p className="text-slate-400">Tambahkan data trading untuk melihat grafik</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Monthly Performance Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-green-500/10 to-green-600/5 backdrop-blur-sm border border-green-500/20 rounded-2xl p-6 animate-slide-up" style={{ animationDelay: '0.9s' }}>
          <div className="text-center">
            <Calendar className="w-8 h-8 text-green-400 mx-auto mb-3" />
            <h4 className="text-green-400 font-medium mb-2">Best Month</h4>
            <p className="text-3xl font-bold text-white">${stats.bestMonth.toFixed(2)}</p>
            <p className="text-slate-400 text-sm mt-2">Performa terbaik</p>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 backdrop-blur-sm border border-blue-500/20 rounded-2xl p-6 animate-slide-up" style={{ animationDelay: '1s' }}>
          <div className="text-center">
            <BarChart3 className="w-8 h-8 text-blue-400 mx-auto mb-3" />
            <h4 className="text-blue-400 font-medium mb-2">Avg Monthly</h4>
            <p className={`text-3xl font-bold ${stats.avgMonthlyPnL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              ${stats.avgMonthlyPnL.toFixed(2)}
            </p>
            <p className="text-slate-400 text-sm mt-2">Rata-rata bulanan</p>
          </div>
        </div>

        <div className="bg-gradient-to-br from-red-500/10 to-red-600/5 backdrop-blur-sm border border-red-500/20 rounded-2xl p-6 animate-slide-up" style={{ animationDelay: '1.1s' }}>
          <div className="text-center">
            <TrendingDown className="w-8 h-8 text-red-400 mx-auto mb-3" />
            <h4 className="text-red-400 font-medium mb-2">Worst Month</h4>
            <p className="text-3xl font-bold text-white">${Math.abs(stats.worstMonth).toFixed(2)}</p>
            <p className="text-slate-400 text-sm mt-2">Performa terburuk</p>
          </div>
        </div>
      </div>

      {/* Trading Insights */}
      <div className="bg-gradient-to-br from-slate-900/80 to-slate-800/60 backdrop-blur-sm border border-slate-600/40 rounded-2xl p-6 animate-slide-up" style={{ animationDelay: '1.2s' }}>
        <h3 className="text-xl font-bold text-white mb-6">Trading Insights</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="flex justify-between items-center py-3 border-b border-slate-700/30">
              <span className="text-slate-400">Total Pips</span>
              <span className={`font-bold ${stats.totalPips >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {stats.totalPips > 0 ? '+' : ''}{stats.totalPips.toFixed(1)}
              </span>
            </div>
            <div className="flex justify-between items-center py-3 border-b border-slate-700/30">
              <span className="text-slate-400">Average Win Trade</span>
              <span className="text-green-400 font-bold">${stats.avgWinningTrade.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center py-3 border-b border-slate-700/30">
              <span className="text-slate-400">Average Loss Trade</span>
              <span className="text-red-400 font-bold">-${stats.avgLosingTrade.toFixed(2)}</span>
            </div>
          </div>
          <div className="space-y-4">
            <div className="flex justify-between items-center py-3 border-b border-slate-700/30">
              <span className="text-slate-400">Profit Factor</span>
              <span className="text-purple-400 font-bold">{stats.profitFactor.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center py-3 border-b border-slate-700/30">
              <span className="text-slate-400">Max Drawdown</span>
              <span className="text-yellow-400 font-bold">${stats.maxDrawdown.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center py-3 border-b border-slate-700/30">
              <span className="text-slate-400">Risk Assessment</span>
              <span className={`font-bold ${
                stats.maxDrawdown < 500 ? 'text-green-400' : 
                stats.maxDrawdown < 1000 ? 'text-yellow-400' : 'text-red-400'
              }`}>
                {stats.maxDrawdown < 500 ? 'Low Risk' : 
                 stats.maxDrawdown < 1000 ? 'Medium Risk' : 'High Risk'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* No Data State */}
      {entries.length === 0 && (
        <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-12 text-center">
          <BarChart3 className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">Belum ada data trading</h3>
          <p className="text-slate-400 mb-6">Mulai dengan menambahkan entry trading pertama Anda</p>
          <button
            onClick={() => window.location.href = '#journal'}
            className="bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300"
          >
            Tambah Entry Trading
          </button>
        </div>
      )}
    </div>
  );
};

export default OverviewDashboard;