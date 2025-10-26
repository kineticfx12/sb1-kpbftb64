import { JournalEntry, TradingAccount } from '../lib/supabase';

export interface DashboardStats {
  totalPnL: number;
  totalTrades: number;
  winRate: number;
  profitFactor: number;
  avgWinningTrade: number;
  avgLosingTrade: number;
  bestMonth: number;
  worstMonth: number;
  avgMonthlyPnL: number;
  totalPips: number;
  winningTrades: number;
  losingTrades: number;
  maxDrawdown: number;
  currentBalance: number;
  bestDay: number;
  worstDay: number;
  consecutiveWins: number;
  consecutiveLosses: number;
  largestWin: number;
  largestLoss: number;
}

export interface RecentTradeData {
  id: string;
  date: string;
  symbol: string;
  entry: 'Buy' | 'Sell';
  pnl: number;
  pips: number;
  status: string;
  lot_size: number;
}

export interface ChartDataPoint {
  date: string;
  value: number;
  cumulative?: number;
  trades?: number;
}

export interface CalendarEntry {
  date: string;
  pnl: number;
  trades: number;
  status: 'profit' | 'loss' | 'breakeven';
}

// Dashboard utility functions
export const dashboardUtils = {
  // Calculate comprehensive dashboard statistics
  calculateDashboardStats: (entries: JournalEntry[]): DashboardStats => {
    if (!entries || entries.length === 0) {
      return {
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
        currentBalance: 0,
        bestDay: 0,
        worstDay: 0,
        consecutiveWins: 0,
        consecutiveLosses: 0,
        largestWin: 0,
        largestLoss: 0
      };
    }

    const winningTrades = entries.filter(entry => entry.pnl_dollar > 0);
    const losingTrades = entries.filter(entry => entry.pnl_dollar < 0);
    
    const totalPnL = entries.reduce((sum, entry) => sum + entry.pnl_dollar, 0);
    const totalTrades = entries.length;
    const winRate = totalTrades > 0 ? (winningTrades.length / totalTrades) * 100 : 0;
    const totalPips = entries.reduce((sum, entry) => sum + entry.pnl_pips, 0);
    
    const avgWinningTrade = winningTrades.length > 0 ? 
      winningTrades.reduce((sum, entry) => sum + entry.pnl_dollar, 0) / winningTrades.length : 0;
    const avgLosingTrade = losingTrades.length > 0 ? 
      Math.abs(losingTrades.reduce((sum, entry) => sum + entry.pnl_dollar, 0)) / losingTrades.length : 0;
    
    const profitFactor = avgLosingTrade > 0 ? 
      (avgWinningTrade * winningTrades.length) / (avgLosingTrade * losingTrades.length) : 0;

    // Calculate monthly stats
    const monthlyData = entries.reduce((acc, entry) => {
      const date = new Date(entry.date);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      
      if (!acc[monthKey]) acc[monthKey] = 0;
      acc[monthKey] += entry.pnl_dollar;
      
      return acc;
    }, {} as Record<string, number>);

    const monthlyValues = Object.values(monthlyData);
    const bestMonth = monthlyValues.length > 0 ? Math.max(...monthlyValues) : 0;
    const worstMonth = monthlyValues.length > 0 ? Math.min(...monthlyValues) : 0;
    const avgMonthlyPnL = monthlyValues.length > 0 ? 
      monthlyValues.reduce((sum, val) => sum + val, 0) / monthlyValues.length : 0;

    // Calculate daily stats
    const dailyData = entries.reduce((acc, entry) => {
      const date = entry.date;
      if (!acc[date]) acc[date] = 0;
      acc[date] += entry.pnl_dollar;
      return acc;
    }, {} as Record<string, number>);

    const dailyValues = Object.values(dailyData);
    const bestDay = dailyValues.length > 0 ? Math.max(...dailyValues) : 0;
    const worstDay = dailyValues.length > 0 ? Math.min(...dailyValues) : 0;

    // Calculate consecutive wins/losses
    let consecutiveWins = 0;
    let consecutiveLosses = 0;
    let currentWinStreak = 0;
    let currentLossStreak = 0;

    const sortedEntries = [...entries].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
    sortedEntries.forEach(entry => {
      if (entry.pnl_dollar > 0) {
        currentWinStreak++;
        currentLossStreak = 0;
        consecutiveWins = Math.max(consecutiveWins, currentWinStreak);
      } else if (entry.pnl_dollar < 0) {
        currentLossStreak++;
        currentWinStreak = 0;
        consecutiveLosses = Math.max(consecutiveLosses, currentLossStreak);
      }
    });

    // Calculate largest win/loss
    const largestWin = winningTrades.length > 0 ? Math.max(...winningTrades.map(t => t.pnl_dollar)) : 0;
    const largestLoss = losingTrades.length > 0 ? Math.abs(Math.min(...losingTrades.map(t => t.pnl_dollar))) : 0;

    // Calculate drawdown
    let runningBalance = entries[0]?.balance || 0;
    let peak = runningBalance;
    let maxDrawdown = 0;

    sortedEntries.forEach(entry => {
      runningBalance += entry.pnl_dollar;
      if (runningBalance > peak) {
        peak = runningBalance;
      }
      const drawdown = peak - runningBalance;
      maxDrawdown = Math.max(maxDrawdown, drawdown);
    });

    // Current balance (latest entry)
    const latestEntry = entries.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
    const currentBalance = latestEntry?.current_balance || 0;

    return {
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
      currentBalance,
      bestDay,
      worstDay,
      consecutiveWins,
      consecutiveLosses,
      largestWin,
      largestLoss
    };
  },

  // Process recent trades data
  processRecentTrades: (entries: JournalEntry[], limit: number = 10): RecentTradeData[] => {
    if (!entries || entries.length === 0) return [];

    return entries
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, limit)
      .map(entry => ({
        id: entry.id,
        date: entry.date,
        symbol: entry.pair_currency,
        entry: entry.entry,
        pnl: entry.pnl_dollar,
        pips: entry.pnl_pips,
        status: entry.status,
        lot_size: entry.lot_size
      }));
  },

  // Process cumulative P&L data for chart
  processCumulativePnLData: (entries: JournalEntry[]): ChartDataPoint[] => {
    if (!entries || entries.length === 0) return [];

    const sortedEntries = [...entries].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
    // Group by date and sum daily P&L
    const dailyData = sortedEntries.reduce((acc, entry) => {
      const date = entry.date;
      if (!acc[date]) {
        acc[date] = { pnl: 0, trades: 0 };
      }
      acc[date].pnl += entry.pnl_dollar;
      acc[date].trades += 1;
      return acc;
    }, {} as Record<string, { pnl: number; trades: number }>);

    // Convert to cumulative data
    let cumulative = 0;
    return Object.entries(dailyData)
      .sort(([a], [b]) => new Date(a).getTime() - new Date(b).getTime())
      .map(([date, data]) => {
        cumulative += data.pnl;
        return {
          date,
          value: data.pnl,
          cumulative,
          trades: data.trades
        };
      });
  },

  // Process calendar data
  processCalendarData: (entries: JournalEntry[]): Record<string, CalendarEntry> => {
    if (!entries || entries.length === 0) return {};

    return entries.reduce((acc, entry) => {
      const date = entry.date;
      if (!acc[date]) {
        acc[date] = {
          date,
          pnl: 0,
          trades: 0,
          status: 'breakeven' as const
        };
      }

      acc[date].pnl += entry.pnl_dollar;
      acc[date].trades += 1;

      // Determine status
      if (acc[date].pnl > 0) {
        acc[date].status = 'profit';
      } else if (acc[date].pnl < 0) {
        acc[date].status = 'loss';
      } else {
        acc[date].status = 'breakeven';
      }

      return acc;
    }, {} as Record<string, CalendarEntry>);
  },

  // Format currency
  formatCurrency: (amount: number): string => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  },

  // Format percentage
  formatPercentage: (value: number): string => {
    return `${value.toFixed(1)}%`;
  },

  // Get performance status
  getPerformanceStatus: (value: number, type: 'pnl' | 'winrate' | 'profitfactor'): {
    status: 'excellent' | 'good' | 'average' | 'poor';
    color: string;
    message: string;
  } => {
    switch (type) {
      case 'pnl':
        if (value >= 1000) return { status: 'excellent', color: 'text-green-400', message: 'Excellent Performance' };
        if (value >= 500) return { status: 'good', color: 'text-green-400', message: 'Good Performance' };
        if (value >= 0) return { status: 'average', color: 'text-yellow-400', message: 'Average Performance' };
        return { status: 'poor', color: 'text-red-400', message: 'Needs Improvement' };
      
      case 'winrate':
        if (value >= 70) return { status: 'excellent', color: 'text-green-400', message: 'Excellent Win Rate' };
        if (value >= 60) return { status: 'good', color: 'text-green-400', message: 'Good Win Rate' };
        if (value >= 50) return { status: 'average', color: 'text-yellow-400', message: 'Average Win Rate' };
        return { status: 'poor', color: 'text-red-400', message: 'Low Win Rate' };
      
      case 'profitfactor':
        if (value >= 2) return { status: 'excellent', color: 'text-green-400', message: 'Excellent Profit Factor' };
        if (value >= 1.5) return { status: 'good', color: 'text-green-400', message: 'Good Profit Factor' };
        if (value >= 1) return { status: 'average', color: 'text-yellow-400', message: 'Average Profit Factor' };
        return { status: 'poor', color: 'text-red-400', message: 'Poor Profit Factor' };
      
      default:
        return { status: 'average', color: 'text-slate-400', message: 'Unknown' };
    }
  },

  // Get trend indicator
  getTrendIndicator: (current: number, previous: number): {
    trend: 'up' | 'down' | 'stable';
    percentage: number;
    color: string;
  } => {
    if (previous === 0) {
      return { trend: 'stable', percentage: 0, color: 'text-slate-400' };
    }

    const percentage = ((current - previous) / Math.abs(previous)) * 100;
    
    if (percentage > 5) {
      return { trend: 'up', percentage, color: 'text-green-400' };
    } else if (percentage < -5) {
      return { trend: 'down', percentage: Math.abs(percentage), color: 'text-red-400' };
    } else {
      return { trend: 'stable', percentage: Math.abs(percentage), color: 'text-slate-400' };
    }
  },

  // Get month name in Indonesian
  getMonthName: (monthNumber: number): string => {
    const months = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    return months[monthNumber - 1] || '';
  },

  // Calculate risk metrics
  calculateRiskMetrics: (entries: JournalEntry[]) => {
    if (!entries || entries.length === 0) return null;

    const sortedEntries = [...entries].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
    let runningBalance = sortedEntries[0]?.balance || 0;
    let peak = runningBalance;
    let maxDrawdown = 0;
    let maxDrawdownPercent = 0;

    sortedEntries.forEach(entry => {
      runningBalance += entry.pnl_dollar;
      
      if (runningBalance > peak) {
        peak = runningBalance;
      }

      const drawdown = peak - runningBalance;
      const drawdownPercent = peak > 0 ? (drawdown / peak) * 100 : 0;

      maxDrawdown = Math.max(maxDrawdown, drawdown);
      maxDrawdownPercent = Math.max(maxDrawdownPercent, drawdownPercent);
    });

    return {
      maxDrawdown,
      maxDrawdownPercent,
      currentBalance: runningBalance,
      peak
    };
  },

  // Get trading account summary
  getAccountSummary: (account: TradingAccount, entries: JournalEntry[]) => {
    const accountEntries = entries.filter(entry => entry.trading_account_id === account.id);
    const stats = dashboardUtils.calculateDashboardStats(accountEntries);
    
    return {
      account,
      stats,
      lastTradeDate: accountEntries.length > 0 ? 
        Math.max(...accountEntries.map(e => new Date(e.date).getTime())) : null,
      totalEntries: accountEntries.length
    };
  }
};