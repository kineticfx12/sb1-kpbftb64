import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Target, Award, Calendar, Clock, BarChart3, PieChart } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useDataRefresh } from '../contexts/DataRefreshContext';
import ProfitLossChart from '../components/statistics/ProfitLossChart';
import SymbolBreakdownChart from '../components/statistics/SymbolBreakdownChart';
import TimeAnalysisChart from '../components/statistics/TimeAnalysisChart';
import MonthlyProfitChart from '../components/statistics/MonthlyProfitChart';
import DayOfWeekChart from '../components/statistics/DayOfWeekChart';
import WinLossDistributionChart from '../components/statistics/WinLossDistributionChart';
import DrawdownChart from '../components/statistics/DrawdownChart';
import '../styles/dashboardv2.css';

interface Stats {
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  totalProfit: number;
  totalPips: number;
  winRate: number;
  profitFactor: number;
}

interface Position {
  profit: number;
  pips: number;
  symbol: string;
  open_time: string;
  close_time: string;
}

const DashboardV2Statistics: React.FC = () => {
  const [stats, setStats] = useState<Stats>({
    totalTrades: 0,
    winningTrades: 0,
    losingTrades: 0,
    totalProfit: 0,
    totalPips: 0,
    winRate: 0,
    profitFactor: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [positions, setPositions] = useState<Position[]>([]);
  const { refreshTrigger } = useDataRefresh();

  useEffect(() => {
    console.log('[Statistics] Loading statistics...');
    loadStatistics();
  }, [refreshTrigger]);

  const loadStatistics = async () => {
    try {
      const userEmail = localStorage.getItem('userEmail');
      if (!userEmail) return;

      const { data: member } = await supabase
        .from('members')
        .select('id')
        .eq('email', userEmail)
        .maybeSingle();

      if (!member) return;

      console.log('[Statistics] Fetching from mt5_positions (Journal data)');

      const { data, error } = await supabase
        .from('mt5_positions')
        .select('profit, pips, symbol, open_time, close_time')
        .eq('user_id', member.id)
        .order('open_time', { ascending: true });

      if (error) throw error;

      const entries = data || [];
      console.log('[Statistics] Loaded', entries.length, 'positions from mt5_positions');

      setPositions(entries);

      const totalTrades = entries.length;
      const winningTrades = entries.filter(e => e.profit > 0).length;
      const losingTrades = entries.filter(e => e.profit < 0).length;
      const totalProfit = entries.reduce((sum, e) => sum + (e.profit || 0), 0);

      const totalPips = entries
        .filter(e => e.profit > 0)
        .reduce((sum, e) => sum + Math.abs(e.pips || 0), 0);

      const winRate = totalTrades > 0 ? (winningTrades / totalTrades) * 100 : 0;

      const totalWins = entries.filter(e => e.profit > 0).reduce((sum, e) => sum + (e.profit || 0), 0);
      const totalLosses = Math.abs(entries.filter(e => e.profit < 0).reduce((sum, e) => sum + (e.profit || 0), 0));
      const profitFactor = totalLosses > 0 ? totalWins / totalLosses : 0;

      console.log('[Statistics] Calculated:', {
        totalTrades,
        totalProfit: totalProfit.toFixed(2),
        totalPips: totalPips.toFixed(2),
        winRate: winRate.toFixed(1) + '%'
      });

      setStats({
        totalTrades,
        winningTrades,
        losingTrades,
        totalProfit,
        totalPips,
        winRate,
        profitFactor,
      });
    } catch (error) {
      console.error('Error loading statistics:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getDailyProfitData = () => {
    const dailyMap = new Map<string, { profit: number; trades: number }>();

    positions.forEach(pos => {
      const date = new Date(pos.close_time || pos.open_time).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
      });

      if (!dailyMap.has(date)) {
        dailyMap.set(date, { profit: 0, trades: 0 });
      }

      const current = dailyMap.get(date)!;
      current.profit += pos.profit;
      current.trades++;
    });

    let cumulative = 0;
    return Array.from(dailyMap.entries()).map(([date, data]) => {
      cumulative += data.profit;
      return {
        date,
        profit: data.profit,
        cumulativeProfit: cumulative
      };
    });
  };

  const getSymbolBreakdown = () => {
    const symbolMap = new Map<string, { trades: number; profit: number; wins: number }>();

    positions.forEach(pos => {
      if (!symbolMap.has(pos.symbol)) {
        symbolMap.set(pos.symbol, { trades: 0, profit: 0, wins: 0 });
      }

      const current = symbolMap.get(pos.symbol)!;
      current.trades++;
      current.profit += pos.profit;
      if (pos.profit > 0) current.wins++;
    });

    return Array.from(symbolMap.entries()).map(([symbol, data]) => ({
      symbol,
      trades: data.trades,
      profit: data.profit,
      winRate: data.trades > 0 ? (data.wins / data.trades) * 100 : 0
    }));
  };

  const getTimeAnalysis = () => {
    const hourMap = new Map<number, { trades: number; profit: number; wins: number }>();

    for (let i = 0; i < 24; i++) {
      hourMap.set(i, { trades: 0, profit: 0, wins: 0 });
    }

    positions.forEach(pos => {
      const hour = new Date(pos.open_time).getHours();
      const current = hourMap.get(hour)!;
      current.trades++;
      current.profit += pos.profit;
      if (pos.profit > 0) current.wins++;
    });

    return Array.from(hourMap.entries()).map(([hour, data]) => ({
      hour,
      trades: data.trades,
      profit: data.profit,
      winRate: data.trades > 0 ? (data.wins / data.trades) * 100 : 0
    }));
  };

  const getMonthlyProfit = () => {
    const monthMap = new Map<string, { profit: number; trades: number; wins: number }>();

    positions.forEach(pos => {
      const month = new Date(pos.close_time || pos.open_time).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short'
      });

      if (!monthMap.has(month)) {
        monthMap.set(month, { profit: 0, trades: 0, wins: 0 });
      }

      const current = monthMap.get(month)!;
      current.profit += pos.profit;
      current.trades++;
      if (pos.profit > 0) current.wins++;
    });

    return Array.from(monthMap.entries()).map(([month, data]) => ({
      month,
      profit: data.profit,
      trades: data.trades,
      winRate: data.trades > 0 ? (data.wins / data.trades) * 100 : 0
    }));
  };

  const getDayOfWeekAnalysis = () => {
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayMap = new Map<string, { trades: number; profit: number; wins: number }>();

    dayNames.forEach(day => {
      dayMap.set(day, { trades: 0, profit: 0, wins: 0 });
    });

    positions.forEach(pos => {
      const dayIndex = new Date(pos.open_time).getDay();
      const dayName = dayNames[dayIndex];
      const current = dayMap.get(dayName)!;
      current.trades++;
      current.profit += pos.profit;
      if (pos.profit > 0) current.wins++;
    });

    return dayNames.map(day => {
      const data = dayMap.get(day)!;
      return {
        day,
        trades: data.trades,
        profit: data.profit,
        winRate: data.trades > 0 ? (data.wins / data.trades) * 100 : 0
      };
    });
  };

  const getWinLossDistribution = () => {
    const ranges = [
      { min: 0, max: 10, label: '$0 - $10' },
      { min: 10, max: 50, label: '$10 - $50' },
      { min: 50, max: 100, label: '$50 - $100' },
      { min: 100, max: 500, label: '$100 - $500' },
      { min: 500, max: Infinity, label: '$500+' }
    ];

    return ranges.map(range => {
      const wins = positions.filter(p => p.profit >= range.min && p.profit < range.max && p.profit > 0).length;
      const losses = positions.filter(p => Math.abs(p.profit) >= range.min && Math.abs(p.profit) < range.max && p.profit < 0).length;

      return {
        range: range.label,
        wins,
        losses
      };
    });
  };

  const getDrawdownData = () => {
    let balance = 0;
    let peak = 0;

    return positions.map(pos => {
      balance += pos.profit;
      peak = Math.max(peak, balance);

      const drawdown = balance - peak;
      const drawdownPercent = peak > 0 ? (Math.abs(drawdown) / peak) * 100 : 0;

      const date = new Date(pos.close_time || pos.open_time).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
      });

      return {
        date,
        balance,
        peak,
        drawdown,
        drawdownPercent
      };
    });
  };

  const statCards = [
    {
      label: 'Total Trades',
      value: stats.totalTrades.toString(),
      icon: Target,
      gradient: 'from-blue-500 to-cyan-500',
    },
    {
      label: 'Win Rate',
      value: `${stats.winRate.toFixed(1)}%`,
      icon: Award,
      gradient: 'from-green-500 to-emerald-500',
    },
    {
      label: 'Total Profit',
      value: `$${stats.totalProfit.toFixed(2)}`,
      icon: stats.totalProfit >= 0 ? TrendingUp : TrendingDown,
      gradient: stats.totalProfit >= 0 ? 'from-green-500 to-emerald-500' : 'from-red-500 to-pink-500',
      textColor: stats.totalProfit >= 0 ? 'text-green-600' : 'text-red-600',
    },
    {
      label: 'Profit Factor',
      value: stats.profitFactor.toFixed(2),
      icon: Target,
      gradient: 'from-amber-500 to-orange-500',
    },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6 v2-animate-fade">
      <div>
        <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-slate-800">Trading Statistics</h1>
        <p className="text-sm sm:text-base text-slate-600 mt-1">Detailed analysis of your trading performance</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="v2-stat-card">
              <div className="flex flex-col sm:flex-row items-start sm:justify-between gap-2 sm:gap-0">
                <div className="flex-1 w-full">
                  <div className={`text-lg sm:text-xl md:text-2xl font-bold mb-1 ${stat.textColor || 'text-slate-800'}`}>
                    {stat.value}
                  </div>
                  <div className="text-xs sm:text-sm text-slate-600 font-medium">{stat.label}</div>
                </div>
                <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center shadow-lg flex-shrink-0`}>
                  <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <div className="v2-glass-card">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="w-5 h-5 text-blue-600" />
            <h3 className="text-base sm:text-lg font-semibold text-slate-800">Daily P&L</h3>
          </div>
          <ProfitLossChart data={getDailyProfitData()} />
        </div>

        <div className="v2-glass-card">
          <div className="flex items-center gap-2 mb-4">
            <PieChart className="w-5 h-5 text-green-600" />
            <h3 className="text-base sm:text-lg font-semibold text-slate-800">Symbol Breakdown</h3>
          </div>
          <div className="max-h-64 overflow-y-auto pr-2">
            <SymbolBreakdownChart data={getSymbolBreakdown()} />
          </div>
        </div>
      </div>

      <div className="v2-glass-card">
        <div className="flex items-center gap-2 mb-4">
          <TrendingDown className="w-5 h-5 text-red-600" />
          <h3 className="text-base sm:text-lg font-semibold text-slate-800">Risk Analysis - Drawdown Chart</h3>
        </div>
        <DrawdownChart data={getDrawdownData()} />
      </div>

      <div className="v2-glass-card">
        <div className="flex items-center gap-2 mb-4">
          <Clock className="w-5 h-5 text-purple-600" />
          <h3 className="text-base sm:text-lg font-semibold text-slate-800">Hourly Performance</h3>
        </div>
        <TimeAnalysisChart data={getTimeAnalysis()} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <div className="v2-glass-card">
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="w-5 h-5 text-indigo-600" />
            <h3 className="text-base sm:text-lg font-semibold text-slate-800">Monthly Profit</h3>
          </div>
          <MonthlyProfitChart data={getMonthlyProfit()} />
        </div>

        <div className="v2-glass-card">
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="w-5 h-5 text-cyan-600" />
            <h3 className="text-base sm:text-lg font-semibold text-slate-800">Day of Week Analysis</h3>
          </div>
          <DayOfWeekChart data={getDayOfWeekAnalysis()} />
        </div>
      </div>

      <div className="v2-glass-card">
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 className="w-5 h-5 text-emerald-600" />
          <h3 className="text-base sm:text-lg font-semibold text-slate-800">Win/Loss Distribution</h3>
        </div>
        <WinLossDistributionChart data={getWinLossDistribution()} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <div className="v2-glass-card">
          <h3 className="text-base sm:text-lg font-semibold text-slate-800 mb-3 sm:mb-4">Performance Breakdown</h3>
          <div className="space-y-2 sm:space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm sm:text-base text-slate-600">Winning Trades</span>
              <span className="text-sm sm:text-base font-semibold text-green-600">{stats.winningTrades}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm sm:text-base text-slate-600">Losing Trades</span>
              <span className="text-sm sm:text-base font-semibold text-red-600">{stats.losingTrades}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm sm:text-base text-slate-600">Total Winning Pips</span>
              <span className="text-sm sm:text-base font-semibold text-blue-600">{stats.totalPips.toFixed(0)}</span>
            </div>
          </div>
        </div>

        <div className="v2-glass-card">
          <h3 className="text-base sm:text-lg font-semibold text-slate-800 mb-3 sm:mb-4">Trading Insights</h3>
          <div className="space-y-2 sm:space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm sm:text-base text-slate-600">Average Win</span>
              <span className="text-sm sm:text-base font-semibold text-green-600">
                ${stats.winningTrades > 0 ? (stats.totalProfit / stats.winningTrades).toFixed(2) : '0.00'}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm sm:text-base text-slate-600">Risk Reward Ratio</span>
              <span className="text-sm sm:text-base font-semibold text-blue-600">1:{stats.profitFactor.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm sm:text-base text-slate-600">Consistency Score</span>
              <span className="text-sm sm:text-base font-semibold text-purple-600">{stats.winRate.toFixed(0)}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardV2Statistics;
