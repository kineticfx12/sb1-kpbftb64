import { supabase } from '../lib/supabase';

export interface TradingStatistics {
  totalBalance: number;
  profitLoss: number;
  totalTrades: number;
  winTrades: number;
  lossTrades: number;
  winRate: number;
  totalPips: number;
  avgProfit: number;
  avgLoss: number;
  profitFactor: number;
  largestWin: number;
  largestLoss: number;
  consecutiveWins: number;
  consecutiveLosses: number;
}

export const statisticsService = {
  async calculateStatistics(userId: string): Promise<TradingStatistics> {
    try {
      console.log('[StatisticsService] Calculating statistics for user:', userId);

      const { data: trades, error } = await supabase
        .from('journal_history')
        .select('*')
        .eq('user_id', userId)
        .order('date', { ascending: true });

      if (error) {
        console.error('[StatisticsService] Query error:', error);
        throw error;
      }

      console.log('[StatisticsService] Loaded', trades?.length || 0, 'trades');

      if (!trades || trades.length === 0) {
        console.log('[StatisticsService] No trades found, returning zero stats');
        return {
          totalBalance: 0,
          profitLoss: 0,
          totalTrades: 0,
          winTrades: 0,
          lossTrades: 0,
          winRate: 0,
          totalPips: 0,
          avgProfit: 0,
          avgLoss: 0,
          profitFactor: 0,
          largestWin: 0,
          largestLoss: 0,
          consecutiveWins: 0,
          consecutiveLosses: 0,
        };
      }

      const totalTrades = trades.length;
      const winTrades = trades.filter(t => t.profit > 0).length;
      const lossTrades = trades.filter(t => t.profit < 0).length;
      const winRate = totalTrades > 0 ? (winTrades / totalTrades) * 100 : 0;

      const totalProfit = trades
        .filter(t => t.profit > 0)
        .reduce((sum, t) => sum + t.profit, 0);

      const totalLoss = Math.abs(
        trades
          .filter(t => t.profit < 0)
          .reduce((sum, t) => sum + t.profit, 0)
      );

      const profitLoss = totalProfit - totalLoss;
      const totalPips = trades.reduce((sum, t) => sum + (t.pips || 0), 0);

      const avgProfit = winTrades > 0 ? totalProfit / winTrades : 0;
      const avgLoss = lossTrades > 0 ? totalLoss / lossTrades : 0;
      const profitFactor = totalLoss > 0 ? totalProfit / totalLoss : totalProfit;

      const largestWin = trades.length > 0
        ? Math.max(...trades.map(t => t.profit))
        : 0;

      const largestLoss = trades.length > 0
        ? Math.min(...trades.map(t => t.profit))
        : 0;

      const { consecutiveWins, consecutiveLosses } = this.calculateConsecutiveWinLoss(trades);

      // Get balance from last trade (already sorted by date ascending)
      const lastTrade = trades[trades.length - 1];
      const totalBalance = lastTrade?.balance || 0;

      console.log('[StatisticsService] ========== STATISTICS SUMMARY ==========');
      console.log('[StatisticsService] Total Trades:', totalTrades);
      console.log('[StatisticsService] Win Trades:', winTrades);
      console.log('[StatisticsService] Loss Trades:', lossTrades);
      console.log('[StatisticsService] Win Rate:', winRate.toFixed(2) + '%');
      console.log('[StatisticsService] Total Profit:', totalProfit.toFixed(2));
      console.log('[StatisticsService] Total Loss:', totalLoss.toFixed(2));
      console.log('[StatisticsService] Net P/L:', profitLoss.toFixed(2));
      console.log('[StatisticsService] Total Pips:', totalPips.toFixed(1));
      console.log('[StatisticsService] Final Balance:', totalBalance.toFixed(2));
      console.log('[StatisticsService] ==========================================');

      return {
        totalBalance,
        profitLoss,
        totalTrades,
        winTrades,
        lossTrades,
        winRate,
        totalPips,
        avgProfit,
        avgLoss,
        profitFactor,
        largestWin,
        largestLoss,
        consecutiveWins,
        consecutiveLosses,
      };
    } catch (error) {
      console.error('Error calculating statistics:', error);
      throw error;
    }
  },

  calculateConsecutiveWinLoss(trades: any[]): {
    consecutiveWins: number;
    consecutiveLosses: number;
  } {
    let maxWins = 0;
    let maxLosses = 0;
    let currentWins = 0;
    let currentLosses = 0;

    trades.forEach(trade => {
      if (trade.profit > 0) {
        currentWins++;
        currentLosses = 0;
        maxWins = Math.max(maxWins, currentWins);
      } else if (trade.profit < 0) {
        currentLosses++;
        currentWins = 0;
        maxLosses = Math.max(maxLosses, currentLosses);
      }
    });

    return {
      consecutiveWins: maxWins,
      consecutiveLosses: maxLosses,
    };
  },

  async getEquityData(userId: string): Promise<{ date: string; balance: number }[]> {
    try {
      const { data: trades, error } = await supabase
        .from('journal_history')
        .select('date, balance')
        .eq('user_id', userId)
        .order('date', { ascending: true });

      if (error) throw error;

      return trades || [];
    } catch (error) {
      console.error('Error getting equity data:', error);
      return [];
    }
  },

  async getMonthlyPerformance(userId: string): Promise<{ month: string; profit: number }[]> {
    try {
      const { data: trades, error } = await supabase
        .from('journal_history')
        .select('date, profit')
        .eq('user_id', userId)
        .order('date', { ascending: true });

      if (error) throw error;

      const monthlyData: { [key: string]: number } = {};

      trades?.forEach(trade => {
        const date = new Date(trade.date);
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

        if (!monthlyData[monthKey]) {
          monthlyData[monthKey] = 0;
        }
        monthlyData[monthKey] += trade.profit;
      });

      return Object.entries(monthlyData).map(([month, profit]) => ({
        month,
        profit,
      }));
    } catch (error) {
      console.error('Error getting monthly performance:', error);
      return [];
    }
  },

  async getSymbolPerformance(userId: string): Promise<{ symbol: string; trades: number; profit: number; winRate: number }[]> {
    try {
      const { data: trades, error } = await supabase
        .from('journal_history')
        .select('symbol, profit')
        .eq('user_id', userId);

      if (error) throw error;

      const symbolData: {
        [key: string]: {
          trades: number;
          profit: number;
          wins: number;
        }
      } = {};

      trades?.forEach(trade => {
        if (!symbolData[trade.symbol]) {
          symbolData[trade.symbol] = { trades: 0, profit: 0, wins: 0 };
        }
        symbolData[trade.symbol].trades++;
        symbolData[trade.symbol].profit += trade.profit;
        if (trade.profit > 0) {
          symbolData[trade.symbol].wins++;
        }
      });

      return Object.entries(symbolData).map(([symbol, data]) => ({
        symbol,
        trades: data.trades,
        profit: data.profit,
        winRate: data.trades > 0 ? (data.wins / data.trades) * 100 : 0,
      }));
    } catch (error) {
      console.error('Error getting symbol performance:', error);
      return [];
    }
  },
};
