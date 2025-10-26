import { JournalEntry } from '../lib/supabase';

export interface WeeklyData {
  weekNumber: number;
  weekLabel: string;
  startDate: string;
  endDate: string;
  totalPnL: number;
  totalTrades: number;
  winTrades: number;
  lossTrades: number;
  winRate: number;
  avgLotSize: number;
  status: 'profit' | 'loss' | 'breakeven' | 'no-data';
  intensity: number; // 0-1 for color intensity
  trades: JournalEntry[];
}

export interface DailyData {
  date: string;
  pnl: number;
  trades: number;
  status: 'profit' | 'loss' | 'breakeven';
  entries: JournalEntry[];
}

export interface MonthlyStats {
  totalPnL: number;
  totalTrades: number;
  profitWeeks: number;
  lossWeeks: number;
  bestWeek: number;
  worstWeek: number;
  avgWeeklyPnL: number;
}

// Calendar utility functions
export const calendarUtils = {
  // Get weeks in a specific month
  getWeeksInMonth: (year: number, month: number): Array<{ weekNumber: number; startDate: Date; endDate: Date }> => {
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const weeks = [];
    
    let currentWeekStart = new Date(firstDay);
    // Start from the beginning of the week (Sunday)
    currentWeekStart.setDate(currentWeekStart.getDate() - currentWeekStart.getDay());
    
    let weekNumber = 1;
    
    while (currentWeekStart <= lastDay) {
      const weekEnd = new Date(currentWeekStart);
      weekEnd.setDate(weekEnd.getDate() + 6);
      
      // Only include weeks that have days in the current month
      if (weekEnd >= firstDay) {
        weeks.push({
          weekNumber,
          startDate: new Date(currentWeekStart),
          endDate: new Date(weekEnd)
        });
        weekNumber++;
      }
      
      currentWeekStart.setDate(currentWeekStart.getDate() + 7);
    }
    
    return weeks;
  },

  // Process entries into weekly data
  processWeeklyData: (entries: JournalEntry[], year: number, month: number): WeeklyData[] => {
    if (!entries || entries.length === 0) return [];

    const weeks = calendarUtils.getWeeksInMonth(year, month);
    const weeklyData: WeeklyData[] = [];

    weeks.forEach(week => {
      // Filter entries for this week
      const weekEntries = entries.filter(entry => {
        const entryDate = new Date(entry.date);
        return entryDate >= week.startDate && entryDate <= week.endDate;
      });

      // Calculate weekly statistics
      const totalPnL = weekEntries.reduce((sum, entry) => sum + entry.pnl_dollar, 0);
      const totalTrades = weekEntries.length;
      const winTrades = weekEntries.filter(entry => entry.pnl_dollar > 0).length;
      const lossTrades = weekEntries.filter(entry => entry.pnl_dollar < 0).length;
      const winRate = totalTrades > 0 ? (winTrades / totalTrades) * 100 : 0;
      const avgLotSize = totalTrades > 0 
        ? weekEntries.reduce((sum, entry) => sum + entry.lot_size, 0) / totalTrades 
        : 0;

      // Determine status and intensity
      let status: 'profit' | 'loss' | 'breakeven' | 'no-data' = 'no-data';
      let intensity = 0;

      if (totalTrades > 0) {
        if (totalPnL > 0) {
          status = 'profit';
          intensity = Math.min(Math.abs(totalPnL) / 1000, 1); // Max intensity at $1000
        } else if (totalPnL < 0) {
          status = 'loss';
          intensity = Math.min(Math.abs(totalPnL) / 1000, 1);
        } else {
          status = 'breakeven';
          intensity = 0.3;
        }
      }

      weeklyData.push({
        weekNumber: week.weekNumber,
        weekLabel: `Week ${week.weekNumber}`,
        startDate: week.startDate.toISOString().split('T')[0],
        endDate: week.endDate.toISOString().split('T')[0],
        totalPnL,
        totalTrades,
        winTrades,
        lossTrades,
        winRate,
        avgLotSize,
        status,
        intensity: Math.max(0.2, intensity), // Minimum intensity for visibility
        trades: weekEntries
      });
    });

    return weeklyData;
  },

  // Process entries into daily data
  processDailyData: (entries: JournalEntry[]): Record<string, DailyData> => {
    if (!entries || entries.length === 0) return {};

    return entries.reduce((acc, entry) => {
      const date = entry.date;
      if (!acc[date]) {
        acc[date] = {
          date,
          pnl: 0,
          trades: 0,
          status: 'breakeven' as const,
          entries: []
        };
      }

      acc[date].pnl += entry.pnl_dollar;
      acc[date].trades += 1;
      acc[date].entries.push(entry);

      // Determine status
      if (acc[date].pnl > 0) {
        acc[date].status = 'profit';
      } else if (acc[date].pnl < 0) {
        acc[date].status = 'loss';
      } else {
        acc[date].status = 'breakeven';
      }

      return acc;
    }, {} as Record<string, DailyData>);
  },

  // Calculate monthly statistics
  calculateMonthlyStats: (weeklyData: WeeklyData[]): MonthlyStats => {
    if (!weeklyData || weeklyData.length === 0) {
      return {
        totalPnL: 0,
        totalTrades: 0,
        profitWeeks: 0,
        lossWeeks: 0,
        bestWeek: 0,
        worstWeek: 0,
        avgWeeklyPnL: 0
      };
    }

    const weeksWithData = weeklyData.filter(week => week.totalTrades > 0);
    
    const totalPnL = weeksWithData.reduce((sum, week) => sum + week.totalPnL, 0);
    const totalTrades = weeksWithData.reduce((sum, week) => sum + week.totalTrades, 0);
    const profitWeeks = weeksWithData.filter(week => week.totalPnL > 0).length;
    const lossWeeks = weeksWithData.filter(week => week.totalPnL < 0).length;
    const bestWeek = weeksWithData.length > 0 ? Math.max(...weeksWithData.map(w => w.totalPnL)) : 0;
    const worstWeek = weeksWithData.length > 0 ? Math.min(...weeksWithData.map(w => w.totalPnL)) : 0;
    const avgWeeklyPnL = weeksWithData.length > 0 ? totalPnL / weeksWithData.length : 0;

    return {
      totalPnL,
      totalTrades,
      profitWeeks,
      lossWeeks,
      bestWeek,
      worstWeek,
      avgWeeklyPnL
    };
  },

  // Get color class based on status and intensity
  getWeekColorClass: (status: WeeklyData['status'], intensity: number): string => {
    switch (status) {
      case 'profit':
        if (intensity >= 0.8) return 'bg-green-600 border-green-400';
        if (intensity >= 0.6) return 'bg-green-700 border-green-500';
        if (intensity >= 0.4) return 'bg-green-800 border-green-600';
        return 'bg-green-900 border-green-700';
      case 'loss':
        if (intensity >= 0.8) return 'bg-red-600 border-red-400';
        if (intensity >= 0.6) return 'bg-red-700 border-red-500';
        if (intensity >= 0.4) return 'bg-red-800 border-red-600';
        return 'bg-red-900 border-red-700';
      case 'breakeven':
        return 'bg-yellow-700 border-yellow-500';
      default:
        return 'bg-slate-800/40 border-slate-600/40';
    }
  },

  // Format currency
  formatCurrency: (amount: number): string => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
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
    return months[monthNumber] || '';
  },

  // Get date range string
  getDateRangeString: (startDate: string, endDate: string): string => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    return `${start.getDate()}-${end.getDate()} ${calendarUtils.getMonthName(start.getMonth())}`;
  },

  // Filter entries by date range
  filterEntriesByDateRange: (entries: JournalEntry[], startDate: string, endDate: string): JournalEntry[] => {
    return entries.filter(entry => {
      const entryDate = new Date(entry.date);
      const start = new Date(startDate);
      const end = new Date(endDate);
      
      return entryDate >= start && entryDate <= end;
    });
  }
};