import { JournalEntry } from '../lib/supabase';

export interface ReasonData {
  reason: string;
  count: number;
  percentage: number;
  totalPnL: number;
  avgPnL: number;
  winTrades: number;
  lossTrades: number;
  winRate: number;
  trades: JournalEntry[];
}

export interface EmotionData {
  emotion: string;
  count: number;
  percentage: number;
  avgPnL: number;
  trades: JournalEntry[];
}

export interface ReasonStats {
  totalReasons: number;
  mostUsedReason: string;
  bestPerformingReason: string;
  worstPerformingReason: string;
  avgReasonsPerTrade: number;
}

export interface FilterOptions {
  dateFrom?: string;
  dateTo?: string;
  symbol?: string;
  strategy?: string;
  year?: number;
  month?: number;
}

// Reason analysis utility functions
export const reasonUtils = {
  // Extract emotions from reason text using keywords
  extractEmotions: (reason: string): string[] => {
    const emotionKeywords = {
      'confident': ['yakin', 'confident', 'pasti', 'mantap', 'optimis'],
      'fearful': ['takut', 'fear', 'khawatir', 'ragu', 'nervous'],
      'greedy': ['greedy', 'serakah', 'fomo', 'chase', 'revenge'],
      'patient': ['sabar', 'patient', 'wait', 'tunggu', 'calm'],
      'excited': ['excited', 'semangat', 'eager', 'antusias'],
      'frustrated': ['frustrated', 'kesal', 'annoyed', 'stress'],
      'disciplined': ['disiplin', 'discipline', 'rules', 'plan'],
      'impulsive': ['impulsive', 'spontan', 'sudden', 'tiba-tiba']
    };

    const foundEmotions: string[] = [];
    const lowerReason = reason.toLowerCase();

    Object.entries(emotionKeywords).forEach(([emotion, keywords]) => {
      if (keywords.some(keyword => lowerReason.includes(keyword))) {
        foundEmotions.push(emotion);
      }
    });

    return foundEmotions.length > 0 ? foundEmotions : ['neutral'];
  },

  // Process entries into reason data
  processReasonData: (entries: JournalEntry[]): ReasonData[] => {
    if (!entries || entries.length === 0) return [];

    // Group by reason
    const reasonMap = entries.reduce((acc, entry) => {
      const reason = entry.reason.trim() || 'No reason provided';
      
      if (!acc[reason]) {
        acc[reason] = {
          reason,
          count: 0,
          percentage: 0,
          totalPnL: 0,
          avgPnL: 0,
          winTrades: 0,
          lossTrades: 0,
          winRate: 0,
          trades: []
        };
      }

      acc[reason].count += 1;
      acc[reason].totalPnL += entry.pnl_dollar;
      acc[reason].trades.push(entry);

      if (entry.pnl_dollar > 0) {
        acc[reason].winTrades += 1;
      } else if (entry.pnl_dollar < 0) {
        acc[reason].lossTrades += 1;
      }

      return acc;
    }, {} as Record<string, ReasonData>);

    // Calculate percentages and averages
    const totalTrades = entries.length;
    const reasonData = Object.values(reasonMap).map(reason => ({
      ...reason,
      percentage: (reason.count / totalTrades) * 100,
      avgPnL: reason.count > 0 ? reason.totalPnL / reason.count : 0,
      winRate: reason.count > 0 ? (reason.winTrades / reason.count) * 100 : 0
    }));

    // Sort by count (most used first)
    return reasonData.sort((a, b) => b.count - a.count);
  },

  // Process entries into emotion data
  processEmotionData: (entries: JournalEntry[]): EmotionData[] => {
    if (!entries || entries.length === 0) return [];

    const emotionMap: Record<string, EmotionData> = {};

    entries.forEach(entry => {
      const emotions = reasonUtils.extractEmotions(entry.reason);
      
      emotions.forEach(emotion => {
        if (!emotionMap[emotion]) {
          emotionMap[emotion] = {
            emotion,
            count: 0,
            percentage: 0,
            avgPnL: 0,
            trades: []
          };
        }

        emotionMap[emotion].count += 1;
        emotionMap[emotion].trades.push(entry);
      });
    });

    // Calculate percentages and averages
    const totalEmotions = Object.values(emotionMap).reduce((sum, emotion) => sum + emotion.count, 0);
    
    const emotionData = Object.values(emotionMap).map(emotion => {
      const totalPnL = emotion.trades.reduce((sum, trade) => sum + trade.pnl_dollar, 0);
      return {
        ...emotion,
        percentage: totalEmotions > 0 ? (emotion.count / totalEmotions) * 100 : 0,
        avgPnL: emotion.trades.length > 0 ? totalPnL / emotion.trades.length : 0
      };
    });

    return emotionData.sort((a, b) => b.count - a.count);
  },

  // Calculate reason statistics
  calculateReasonStats: (reasonData: ReasonData[]): ReasonStats => {
    if (!reasonData || reasonData.length === 0) {
      return {
        totalReasons: 0,
        mostUsedReason: '',
        bestPerformingReason: '',
        worstPerformingReason: '',
        avgReasonsPerTrade: 0
      };
    }

    const totalReasons = reasonData.length;
    const mostUsedReason = reasonData[0]?.reason || '';
    const bestPerformingReason = reasonData.reduce((best, current) => 
      current.avgPnL > best.avgPnL ? current : best
    ).reason;
    const worstPerformingReason = reasonData.reduce((worst, current) => 
      current.avgPnL < worst.avgPnL ? current : worst
    ).reason;
    
    const totalTrades = reasonData.reduce((sum, reason) => sum + reason.count, 0);
    const avgReasonsPerTrade = totalTrades > 0 ? totalReasons / totalTrades : 0;

    return {
      totalReasons,
      mostUsedReason,
      bestPerformingReason,
      worstPerformingReason,
      avgReasonsPerTrade
    };
  },

  // Filter entries by criteria
  filterEntries: (entries: JournalEntry[], filters: FilterOptions): JournalEntry[] => {
    if (!entries || entries.length === 0) return [];

    return entries.filter(entry => {
      // Date range filter
      if (filters.dateFrom && entry.date < filters.dateFrom) return false;
      if (filters.dateTo && entry.date > filters.dateTo) return false;
      
      // Year filter
      if (filters.year && new Date(entry.date).getFullYear() !== filters.year) return false;
      
      // Month filter
      if (filters.month && new Date(entry.date).getMonth() + 1 !== filters.month) return false;
      
      // Symbol filter
      if (filters.symbol && entry.pair_currency !== filters.symbol) return false;
      
      // Strategy filter
      if (filters.strategy && entry.strategy !== filters.strategy) return false;

      return true;
    });
  },

  // Get available years from entries
  getAvailableYears: (entries: JournalEntry[]): number[] => {
    if (!entries || entries.length === 0) return [];

    const years = [...new Set(entries.map(entry => new Date(entry.date).getFullYear()))];
    return years.sort((a, b) => b - a);
  },

  // Get available months for a year
  getAvailableMonths: (entries: JournalEntry[], year?: number): number[] => {
    if (!entries || entries.length === 0) return [];

    const filteredEntries = year 
      ? entries.filter(entry => new Date(entry.date).getFullYear() === year)
      : entries;

    const months = [...new Set(filteredEntries.map(entry => new Date(entry.date).getMonth() + 1))];
    return months.sort((a, b) => a - b);
  },

  // Get available symbols
  getAvailableSymbols: (entries: JournalEntry[]): string[] => {
    if (!entries || entries.length === 0) return [];

    const symbols = [...new Set(entries.map(entry => entry.pair_currency))];
    return symbols.sort();
  },

  // Get available strategies
  getAvailableStrategies: (entries: JournalEntry[]): string[] => {
    if (!entries || entries.length === 0) return [];

    const strategies = [...new Set(entries.map(entry => entry.strategy))];
    return strategies.sort();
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
  },

  // Get emotion color
  getEmotionColor: (emotion: string): { bg: string; text: string; border: string } => {
    const colors = {
      'confident': { bg: 'bg-green-500/20', text: 'text-green-400', border: 'border-green-500/30' },
      'fearful': { bg: 'bg-red-500/20', text: 'text-red-400', border: 'border-red-500/30' },
      'greedy': { bg: 'bg-orange-500/20', text: 'text-orange-400', border: 'border-orange-500/30' },
      'patient': { bg: 'bg-blue-500/20', text: 'text-blue-400', border: 'border-blue-500/30' },
      'excited': { bg: 'bg-yellow-500/20', text: 'text-yellow-400', border: 'border-yellow-500/30' },
      'frustrated': { bg: 'bg-purple-500/20', text: 'text-purple-400', border: 'border-purple-500/30' },
      'disciplined': { bg: 'bg-cyan-500/20', text: 'text-cyan-400', border: 'border-cyan-500/30' },
      'impulsive': { bg: 'bg-pink-500/20', text: 'text-pink-400', border: 'border-pink-500/30' },
      'neutral': { bg: 'bg-slate-500/20', text: 'text-slate-400', border: 'border-slate-500/30' }
    };

    return colors[emotion] || colors['neutral'];
  },

  // Get reason performance status
  getReasonPerformance: (avgPnL: number): { status: string; color: string; icon: string } => {
    if (avgPnL > 100) {
      return { status: 'Excellent', color: 'text-green-400', icon: '🚀' };
    } else if (avgPnL > 50) {
      return { status: 'Good', color: 'text-green-400', icon: '✅' };
    } else if (avgPnL > 0) {
      return { status: 'Average', color: 'text-yellow-400', icon: '⚡' };
    } else if (avgPnL > -50) {
      return { status: 'Poor', color: 'text-orange-400', icon: '⚠️' };
    } else {
      return { status: 'Very Poor', color: 'text-red-400', icon: '❌' };
    }
  }
};