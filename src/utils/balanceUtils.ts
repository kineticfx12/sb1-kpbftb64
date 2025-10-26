import { JournalEntry, TradingAccount } from '../lib/supabase';

export interface BalanceCalculation {
  currentBalance: number;
  totalPnL: number;
  runningBalance: number;
}

export interface TradeFormData {
  date: string;
  time?: string;
  pair_currency: string;
  entry: 'Buy' | 'Sell';
  status: 'TP' | 'SL' | 'BE' | 'CL' | 'CP';
  lot_size: number;
  stop_loss_pips: number;
  take_profit_pips: number;
  pnl_dollar: number;
  chart_link: string;
  reason: string;
  strategy: 'Scalping' | 'Gambling' | 'Swing' | 'Intraday';
}

// Balance calculation utilities
export const balanceUtils = {
  // Calculate current balance based on starting balance and all trades
  calculateRunningBalance: (
    startingBalance: number, 
    entries: JournalEntry[], 
    upToDate?: string
  ): { currentBalance: number; totalPnL: number; runningBalances: { [key: string]: number } } => {
    // Sort entries by date to calculate running balance
    const sortedEntries = [...entries].sort((a, b) => 
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    // Filter entries up to specific date if provided
    const filteredEntries = upToDate 
      ? sortedEntries.filter(entry => entry.date <= upToDate)
      : sortedEntries;

    let runningBalance = startingBalance;
    let totalPnL = 0;
    const runningBalances: { [key: string]: number } = {};

    // Calculate running balance from all previous trades
    filteredEntries.forEach(entry => {
      totalPnL += entry.pnl_dollar;
      runningBalance += entry.pnl_dollar;
      runningBalances[entry.id] = runningBalance;
    });

    return {
      currentBalance: runningBalance,
      totalPnL,
      runningBalances
    };
  },

  // Calculate current balance based on starting balance and all trades
  calculateCurrentBalance: (
    startingBalance: number, 
    entries: JournalEntry[], 
    newPnL?: number
  ): BalanceCalculation => {
    const result = balanceUtils.calculateRunningBalance(startingBalance, entries);
    
    let finalBalance = result.currentBalance;
    let finalPnL = result.totalPnL;
    
    // Add new PnL if provided
    if (newPnL !== undefined) {
      finalPnL += newPnL;
      finalBalance += newPnL;
    }

    return {
      currentBalance: finalBalance,
      totalPnL: finalPnL,
      runningBalance: finalBalance
    };
  },

  // Auto-determine PnL sign based on status
  calculatePnLWithStatus: (pnlAmount: number, status: string): number => {
    const absolutePnL = Math.abs(pnlAmount);
    
    switch (status) {
      case 'TP': // Take Profit
      case 'CP': // Close Profit
      case 'BE': // Break Even (could be slight profit)
        return absolutePnL; // Positive
      case 'SL': // Stop Loss
      case 'CL': // Close Loss
        return -absolutePnL; // Negative
      default:
        return pnlAmount; // Keep original sign
    }
  },

  // Calculate pips based on PnL and lot size (estimation)
  calculatePipsFromPnL: (pnlDollar: number, lotSize: number, pairCurrency: string): number => {
    // Basic pip value calculation (simplified)
    // For major pairs like EURUSD, GBPUSD: 1 pip = $10 per standard lot
    // For JPY pairs: 1 pip = $10 per standard lot (but different decimal places)
    // For Gold (XAUUSD): 1 pip = $10 per standard lot
    
    let pipValue = 10; // Default for major pairs
    
    if (pairCurrency.includes('JPY')) {
      pipValue = 10; // JPY pairs
    } else if (pairCurrency.includes('XAU') || pairCurrency.includes('GOLD')) {
      pipValue = 10; // Gold
    }
    
    const pips = lotSize > 0 ? (pnlDollar / lotSize) / pipValue : 0;
    return Math.round(pips * 10) / 10; // Round to 1 decimal place
  },

  // Validate trade form data
  validateTradeForm: (formData: TradeFormData): { isValid: boolean; errors: string[] } => {
    const errors: string[] = [];

    if (!formData.date) {
      errors.push('Tanggal wajib diisi');
    }

    if (!formData.pair_currency.trim()) {
      errors.push('Symbol/Pair wajib diisi');
    }

    if (formData.lot_size <= 0) {
      errors.push('Lot size harus lebih dari 0');
    }

    if (formData.pnl_dollar === 0) {
      errors.push('PnL tidak boleh 0');
    }

    if (!formData.reason.trim()) {
      errors.push('Reason/Deskripsi wajib diisi');
    }

    // Validate URL format for chart link
    if (formData.chart_link && formData.chart_link.trim()) {
      try {
        new URL(formData.chart_link);
      } catch {
        errors.push('Chart link harus berupa URL yang valid');
      }
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  },

  // Format currency display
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

  // Get status color and label
  getStatusDisplay: (status: string): { color: string; bgColor: string; label: string } => {
    switch (status) {
      case 'TP':
        return { 
          color: 'text-green-400', 
          bgColor: 'bg-green-500/20', 
          label: 'Take Profit' 
        };
      case 'SL':
        return { 
          color: 'text-red-400', 
          bgColor: 'bg-red-500/20', 
          label: 'Stop Loss' 
        };
      case 'BE':
        return { 
          color: 'text-yellow-400', 
          bgColor: 'bg-yellow-500/20', 
          label: 'Break Even' 
        };
      case 'CL':
        return { 
          color: 'text-red-400', 
          bgColor: 'bg-red-500/20', 
          label: 'Close Loss' 
        };
      case 'CP':
        return { 
          color: 'text-green-400', 
          bgColor: 'bg-green-500/20', 
          label: 'Close Profit' 
        };
      default:
        return { 
          color: 'text-slate-400', 
          bgColor: 'bg-slate-500/20', 
          label: status 
        };
    }
  },

  // Get entry type display
  getEntryDisplay: (entry: string): { color: string; bgColor: string } => {
    return entry === 'Buy' 
      ? { color: 'text-green-400', bgColor: 'bg-green-500/20' }
      : { color: 'text-red-400', bgColor: 'bg-red-500/20' };
  },

  // Calculate trading statistics
  calculateTradingStats: (entries: JournalEntry[]) => {
    if (!entries || entries.length === 0) {
      return {
        totalTrades: 0,
        winningTrades: 0,
        losingTrades: 0,
        winRate: 0,
        totalPnL: 0,
        totalPips: 0,
        avgWin: 0,
        avgLoss: 0,
        profitFactor: 0,
        largestWin: 0,
        largestLoss: 0
      };
    }

    const winningTrades = entries.filter(entry => entry.pnl_dollar > 0);
    const losingTrades = entries.filter(entry => entry.pnl_dollar < 0);
    
    const totalTrades = entries.length;
    const winRate = (winningTrades.length / totalTrades) * 100;
    const totalPnL = entries.reduce((sum, entry) => sum + entry.pnl_dollar, 0);
    const totalPips = entries.reduce((sum, entry) => sum + entry.pnl_pips, 0);
    
    const avgWin = winningTrades.length > 0 
      ? winningTrades.reduce((sum, entry) => sum + entry.pnl_dollar, 0) / winningTrades.length 
      : 0;
    
    const avgLoss = losingTrades.length > 0 
      ? Math.abs(losingTrades.reduce((sum, entry) => sum + entry.pnl_dollar, 0)) / losingTrades.length 
      : 0;
    
    const profitFactor = avgLoss > 0 
      ? (avgWin * winningTrades.length) / (avgLoss * losingTrades.length) 
      : 0;

    const largestWin = winningTrades.length > 0 
      ? Math.max(...winningTrades.map(t => t.pnl_dollar)) 
      : 0;
    
    const largestLoss = losingTrades.length > 0 
      ? Math.abs(Math.min(...losingTrades.map(t => t.pnl_dollar))) 
      : 0;

    return {
      totalTrades,
      winningTrades: winningTrades.length,
      losingTrades: losingTrades.length,
      winRate,
      totalPnL,
      totalPips,
      avgWin,
      avgLoss,
      profitFactor,
      largestWin,
      largestLoss
    };
  },

  // Get popular currency pairs
  getPopularPairs: (): string[] => {
    return [
      'XAUUSD', 'EURUSD', 'GBPUSD', 'USDJPY', 'USDCHF', 'AUDUSD', 'USDCAD', 'NZDUSD',
      'EURJPY', 'GBPJPY', 'AUDJPY', 'CHFJPY', 'EURGBP', 'EURAUD', 'GBPAUD', 'AUDCAD',
      'BTCUSD', 'ETHUSD', 'LTCUSD', 'ADAUSD', 'DOTUSD', 'LINKUSD', 'BNBUSD', 'SOLUSD'
    ];
  },

  // Get lot size options
  getLotSizeOptions: (): number[] => {
    return [
      0.01, 0.02, 0.03, 0.04, 0.05, 0.06, 0.07, 0.08, 0.09, 0.10,
      0.15, 0.20, 0.25, 0.30, 0.40, 0.50, 0.75, 1.00, 1.50, 2.00,
      2.50, 3.00, 4.00, 5.00, 7.50, 10.00, 15.00, 20.00, 25.00, 50.00, 100.00
    ];
  }
};