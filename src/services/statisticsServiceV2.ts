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

export const statisticsServiceV2 = {
  async calculateStatistics(userId: string): Promise<TradingStatistics> {
    try {
      console.log('[StatisticsServiceV2] Calculating statistics for user:', userId);
      console.log('[StatisticsServiceV2] ⚠️ ONLY USING DATA FROM mt5_positions TABLE!');

      const { data: positions, error } = await supabase
        .from('mt5_positions')
        .select('*')
        .eq('user_id', userId)
        .order('open_time', { ascending: true });

      if (error) {
        console.error('[StatisticsServiceV2] Query error:', error);
        throw error;
      }

      console.log('[StatisticsServiceV2] Loaded', positions?.length || 0, 'positions');

      if (!positions || positions.length === 0) {
        console.log('[StatisticsServiceV2] No positions found, returning zero stats');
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

      const totalTrades = positions.length;
      const winTrades = positions.filter(p => p.profit > 0).length;
      const lossTrades = positions.filter(p => p.profit < 0).length;
      const winRate = totalTrades > 0 ? (winTrades / totalTrades) * 100 : 0;

      const totalProfit = positions
        .filter(p => p.profit > 0)
        .reduce((sum, p) => sum + p.profit, 0);

      const totalLoss = Math.abs(
        positions
          .filter(p => p.profit < 0)
          .reduce((sum, p) => sum + p.profit, 0)
      );

      const profitLoss = totalProfit - totalLoss;

      // Calculate Total Pips = Only Winning Pips (not net)
      const totalPips = positions
        .filter(p => p.profit > 0)
        .reduce((sum, p) => sum + Math.abs(p.pips || 0), 0);

      const avgProfit = winTrades > 0 ? totalProfit / winTrades : 0;
      const avgLoss = lossTrades > 0 ? totalLoss / lossTrades : 0;
      const profitFactor = totalLoss > 0 ? totalProfit / totalLoss : totalProfit;

      const largestWin = positions.length > 0
        ? Math.max(...positions.map(p => p.profit))
        : 0;

      const largestLoss = positions.length > 0
        ? Math.min(...positions.map(p => p.profit))
        : 0;

      const { consecutiveWins, consecutiveLosses } = this.calculateConsecutiveWinLoss(positions);

      // Calculate balance: start with 0 and add all profits
      const totalBalance = positions.reduce((sum, p) => sum + p.profit, 0);

      console.log('[StatisticsServiceV2] ========== STATISTICS SUMMARY ==========');
      console.log('[StatisticsServiceV2] Source: mt5_positions table ONLY');
      console.log('[StatisticsServiceV2] Total Positions:', totalTrades);
      console.log('[StatisticsServiceV2] Win Positions:', winTrades);
      console.log('[StatisticsServiceV2] Loss Positions:', lossTrades);
      console.log('[StatisticsServiceV2] Win Rate:', winRate.toFixed(2) + '%');
      console.log('[StatisticsServiceV2] Total Profit:', totalProfit.toFixed(2));
      console.log('[StatisticsServiceV2] Total Loss:', totalLoss.toFixed(2));
      console.log('[StatisticsServiceV2] Net P/L:', profitLoss.toFixed(2));
      console.log('[StatisticsServiceV2] Total Pips:', totalPips.toFixed(1));
      console.log('[StatisticsServiceV2] Balance:', totalBalance.toFixed(2));
      console.log('[StatisticsServiceV2] ==========================================');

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
      console.error('[StatisticsServiceV2] Error calculating statistics:', error);
      throw error;
    }
  },

  calculateConsecutiveWinLoss(positions: any[]): { consecutiveWins: number; consecutiveLosses: number } {
    let maxConsecutiveWins = 0;
    let maxConsecutiveLosses = 0;
    let currentWinStreak = 0;
    let currentLossStreak = 0;

    positions.forEach(pos => {
      if (pos.profit > 0) {
        currentWinStreak++;
        currentLossStreak = 0;
        maxConsecutiveWins = Math.max(maxConsecutiveWins, currentWinStreak);
      } else if (pos.profit < 0) {
        currentLossStreak++;
        currentWinStreak = 0;
        maxConsecutiveLosses = Math.max(maxConsecutiveLosses, currentLossStreak);
      }
    });

    return {
      consecutiveWins: maxConsecutiveWins,
      consecutiveLosses: maxConsecutiveLosses,
    };
  },
};
