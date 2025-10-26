import { JournalEntry } from '../lib/supabase';

export interface ChartDataPoint {
  date: string;
  value: number;
  cumulative?: number;
  trades?: number;
}

export interface MonthlyData {
  month: string;
  year: number;
  pnl: number;
  trades: number;
  winTrades: number;
  lossTrades: number;
}

export interface DailyPnLData {
  date: string;
  pnl: number;
  trades: number;
  status: 'profit' | 'loss' | 'breakeven';
}

export interface WinLossData {
  wins: number;
  losses: number;
  breakeven: number;
  winRate: number;
  totalTrades: number;
}

export interface RiskRewardData {
  avgWin: number;
  avgLoss: number;
  profitFactor: number;
  riskRewardRatio: number;
  expectancy: number;
}

export interface DrawdownData {
  date: string;
  balance: number;
  drawdown: number;
  drawdownPercent: number;
  peak: number;
}

// Utility functions for data processing
export const chartUtils = {
  // Process entries for daily P&L line chart
  processDailyPnLData: (entries: JournalEntry[]): ChartDataPoint[] => {
    if (!entries || entries.length === 0) return [];

    // Group by date and sum P&L
    const dailyData = entries.reduce((acc, entry) => {
      const date = entry.date;
      if (!acc[date]) {
        acc[date] = { pnl: 0, trades: 0 };
      }
      acc[date].pnl += entry.pnl_dollar;
      acc[date].trades += 1;
      return acc;
    }, {} as Record<string, { pnl: number; trades: number }>);

    // Convert to array and sort by date
    return Object.entries(dailyData)
      .map(([date, data]) => ({
        date,
        value: data.pnl,
        trades: data.trades
      }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  },

  // Process entries for cumulative P&L
  processCumulativePnLData: (entries: JournalEntry[]): ChartDataPoint[] => {
    const dailyData = chartUtils.processDailyPnLData(entries);
    let cumulative = 0;

    return dailyData.map(point => {
      cumulative += point.value;
      return {
        ...point,
        cumulative
      };
    });
  },

  // Process entries for win/loss donut chart
  processWinLossData: (entries: JournalEntry[]): WinLossData => {
    if (!entries || entries.length === 0) {
      return {
        wins: 0,
        losses: 0,
        breakeven: 0,
        winRate: 0,
        totalTrades: 0
      };
    }

    const wins = entries.filter(entry => entry.pnl_dollar > 0).length;
    const losses = entries.filter(entry => entry.pnl_dollar < 0).length;
    const breakeven = entries.filter(entry => entry.pnl_dollar === 0).length;
    const totalTrades = entries.length;
    const winRate = totalTrades > 0 ? (wins / totalTrades) * 100 : 0;

    return {
      wins,
      losses,
      breakeven,
      winRate,
      totalTrades
    };
  },

  // Process entries for risk/reward analysis
  processRiskRewardData: (entries: JournalEntry[]): RiskRewardData => {
    if (!entries || entries.length === 0) {
      return {
        avgWin: 0,
        avgLoss: 0,
        profitFactor: 0,
        riskRewardRatio: 0,
        expectancy: 0
      };
    }

    const winningTrades = entries.filter(entry => entry.pnl_dollar > 0);
    const losingTrades = entries.filter(entry => entry.pnl_dollar < 0);

    const avgWin = winningTrades.length > 0 
      ? winningTrades.reduce((sum, entry) => sum + entry.pnl_dollar, 0) / winningTrades.length 
      : 0;

    const avgLoss = losingTrades.length > 0 
      ? Math.abs(losingTrades.reduce((sum, entry) => sum + entry.pnl_dollar, 0)) / losingTrades.length 
      : 0;

    const profitFactor = avgLoss > 0 
      ? (avgWin * winningTrades.length) / (avgLoss * losingTrades.length) 
      : 0;

    const riskRewardRatio = avgLoss > 0 ? avgWin / avgLoss : 0;

    const winRate = entries.length > 0 ? (winningTrades.length / entries.length) : 0;
    const expectancy = (winRate * avgWin) - ((1 - winRate) * avgLoss);

    return {
      avgWin,
      avgLoss,
      profitFactor,
      riskRewardRatio,
      expectancy
    };
  },

  // Process entries for calendar P&L
  processCalendarData: (entries: JournalEntry[]): Record<string, DailyPnLData> => {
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
    }, {} as Record<string, DailyPnLData>);
  },

  // Process entries for drawdown analysis
  processDrawdownData: (entries: JournalEntry[]): DrawdownData[] => {
    if (!entries || entries.length === 0) return [];

    const sortedEntries = [...entries].sort((a, b) => 
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    let runningBalance = sortedEntries[0]?.balance || 0;
    let peak = runningBalance;
    const drawdownData: DrawdownData[] = [];

    sortedEntries.forEach(entry => {
      runningBalance += entry.pnl_dollar;
      
      if (runningBalance > peak) {
        peak = runningBalance;
      }

      const drawdown = peak - runningBalance;
      const drawdownPercent = peak > 0 ? (drawdown / peak) * 100 : 0;

      drawdownData.push({
        date: entry.date,
        balance: runningBalance,
        drawdown,
        drawdownPercent,
        peak
      });
    });

    return drawdownData;
  },

  // Process entries for monthly data
  processMonthlyData: (entries: JournalEntry[]): MonthlyData[] => {
    if (!entries || entries.length === 0) return [];

    const monthlyMap = entries.reduce((acc, entry) => {
      const date = new Date(entry.date);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const monthName = date.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });

      if (!acc[monthKey]) {
        acc[monthKey] = {
          month: monthName,
          year: date.getFullYear(),
          pnl: 0,
          trades: 0,
          winTrades: 0,
          lossTrades: 0
        };
      }

      acc[monthKey].pnl += entry.pnl_dollar;
      acc[monthKey].trades += 1;

      if (entry.pnl_dollar > 0) {
        acc[monthKey].winTrades += 1;
      } else if (entry.pnl_dollar < 0) {
        acc[monthKey].lossTrades += 1;
      }

      return acc;
    }, {} as Record<string, MonthlyData>);

    return Object.values(monthlyMap).sort((a, b) => {
      const aDate = new Date(a.year, parseInt(a.month.split(' ')[0]) - 1);
      const bDate = new Date(b.year, parseInt(b.month.split(' ')[0]) - 1);
      return aDate.getTime() - bDate.getTime();
    });
  },

  // Get available years from entries
  getAvailableYears: (entries: JournalEntry[]): number[] => {
    if (!entries || entries.length === 0) return [];

    const years = [...new Set(entries.map(entry => new Date(entry.date).getFullYear()))];
    return years.sort((a, b) => b - a); // Descending order
  },

  // Get available months for a specific year
  getAvailableMonths: (entries: JournalEntry[], year?: number): number[] => {
    if (!entries || entries.length === 0) return [];

    const filteredEntries = year 
      ? entries.filter(entry => new Date(entry.date).getFullYear() === year)
      : entries;

    const months = [...new Set(filteredEntries.map(entry => new Date(entry.date).getMonth() + 1))];
    return months.sort((a, b) => a - b); // Ascending order
  },

  // Filter entries by date range
  filterEntriesByDate: (entries: JournalEntry[], year?: number, month?: number): JournalEntry[] => {
    if (!entries || entries.length === 0) return [];

    return entries.filter(entry => {
      const entryDate = new Date(entry.date);
      
      if (year && entryDate.getFullYear() !== year) return false;
      if (month && entryDate.getMonth() + 1 !== month) return false;
      
      return true;
    });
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

  // Get month name in Indonesian
  getMonthName: (monthNumber: number): string => {
    const months = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    return months[monthNumber - 1] || '';
  }
};