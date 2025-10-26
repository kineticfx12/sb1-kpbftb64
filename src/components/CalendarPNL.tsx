import React, { useState, useEffect } from 'react';
import { Calendar, Plus, Save, X, TrendingUp, TrendingDown, DollarSign, BarChart3, PieChart, Activity, Trash2, Clock } from 'lucide-react';
import { journalService, JournalEntry } from '../lib/supabase';
import WeeklyHeatmap from './calendar/WeeklyHeatmap';
import QuickDatePicker from './calendar/QuickDatePicker';

interface CalendarEntry {
  date: string;
  pnl: number;
  notes: string;
  status: 'profit' | 'loss' | 'breakeven';
  trades: number;
}

interface CalendarPNLProps {
  selectedAccountId: string;
  userEmail: string;
}

const CalendarPNL: React.FC<CalendarPNLProps> = ({ selectedAccountId, userEmail }) => {
  const [calendarData, setCalendarData] = useState<{ [key: string]: CalendarEntry }>({});
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [editForm, setEditForm] = useState({
    pnl: '',
    notes: '',
    trades: '1',
    status: 'profit' as 'profit' | 'loss' | 'breakeven'
  });
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [weekFilter, setWeekFilter] = useState<{ startDate: string; endDate: string } | null>(null);
  const [showQuickPicker, setShowQuickPicker] = useState(false);

  // Load calendar data from database
  const loadCalendarData = async () => {
    if (!selectedAccountId) return;
    
    setIsLoading(true);
    try {
      // Load data from Journal Trading database
      const result = await journalService.getAccountEntries(selectedAccountId);
      
      if (result.success && result.entries) {
        // Group entries by date and calculate daily P&L
        const dailyData = result.entries.reduce((acc, entry) => {
          const date = entry.date;
          if (!acc[date]) {
            acc[date] = {
              date,
              pnl: 0,
              trades: 0,
              status: 'breakeven' as const,
              notes: ''
            };
          }
          
          acc[date].pnl += entry.pnl_dollar;
          acc[date].trades += 1;
          
          // Determine status based on total P&L
          if (acc[date].pnl > 0) {
            acc[date].status = 'profit';
          } else if (acc[date].pnl < 0) {
            acc[date].status = 'loss';
          } else {
            acc[date].status = 'breakeven';
          }
          
          // Combine notes from all trades on the same day
          if (entry.reason && !acc[date].notes.includes(entry.reason)) {
            acc[date].notes = acc[date].notes ? `${acc[date].notes}; ${entry.reason}` : entry.reason;
          }
          
          return acc;
        }, {} as { [key: string]: CalendarEntry });
        
        setCalendarData(dailyData);
      }
    } catch (error) {
      console.error('Error loading calendar data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (selectedAccountId) {
      loadCalendarData();
    }
  }, [selectedAccountId]);

  // Handle week filter from weekly heatmap
  const handleWeekFilter = (startDate: string, endDate: string) => {
    setWeekFilter({ startDate, endDate });
    // You could add visual highlighting or filtering logic here
  };

  // Save manual calendar entry
  const saveManualEntry = async () => {
    if (!selectedDate) return;
    
    setIsLoading(true);
    try {
      const pnlValue = parseFloat(editForm.pnl) || 0;
      const tradesValue = parseInt(editForm.trades) || 1;
      let status: 'profit' | 'loss' | 'breakeven' = 'breakeven';
      
      if (pnlValue > 0) status = 'profit';
      else if (pnlValue < 0) status = 'loss';
      
      // Get trading account initial balance
      const accountResult = await tradingAccountService.getTradingAccountsByMemberId(userEmail);
      const account = accountResult.success && accountResult.accounts ? 
        accountResult.accounts.find(acc => acc.id === selectedAccountId) : null;
      const initialBalance = account?.initial_balance || 10000;
      
      // Create a manual journal entry for this date
      const manualEntry = {
        user_email: userEmail,
        date: selectedDate,
        pair_currency: 'MANUAL_ENTRY',
        lot_size: 1,
        balance: initialBalance,
        entry: 'Buy' as const,
        pnl_pips: pnlValue / 10, // Estimate pips
        pnl_dollar: pnlValue,
        current_balance: 0, // Will be calculated by backend
        link: null,
        method: 'Manual Entry',
        strategy: 'Scalping' as const,
        status: status === 'profit' ? 'TP' as const : status === 'loss' ? 'SL' as const : 'BE' as const,
        reason: editForm.notes || 'Manual calendar entry'
      };
      
      // Check if there's already a manual entry for this date
      const existingEntries = await journalService.getAccountEntries(selectedAccountId);
      if (existingEntries.success && existingEntries.entries) {
        const manualEntryExists = existingEntries.entries.find(
          entry => entry.date === selectedDate && entry.pair_currency === 'MANUAL_ENTRY'
        );
        
        if (manualEntryExists) {
          // Update existing manual entry
          await journalService.updateEntry(manualEntryExists.id, manualEntry);
        } else {
          // Create new manual entry
          await journalService.createEntry(selectedAccountId, manualEntry);
        }
      }
      
      // Reload calendar data
      await loadCalendarData();
      
      setIsEditing(false);
      setSelectedDate(null);
    } catch (error) {
      console.error('Error saving manual entry:', error);
      alert('Error saving entry. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Get days in current month
  const getDaysInMonth = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    // Add all days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(day);
    }
    
    return days;
  };

  // Handle date click
  const handleDateClick = (day: number) => {
    const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    setSelectedDate(dateStr);
    
    const existingEntry = calendarData[dateStr];
    if (existingEntry) {
      setEditForm({
        pnl: (existingEntry.pnl ?? 0).toString(),
        notes: existingEntry.notes,
        trades: (existingEntry.trades ?? 1).toString(),
        status: existingEntry.status
      });
    } else {
      setEditForm({
        pnl: '',
        notes: '',
        trades: '1',
        status: 'profit'
      });
    }
    setIsEditing(true);
  };

  // Handle save entry
  const handleSaveEntry = async () => {
    await saveManualEntry();
  };

  // Handle delete manual entry - FIXED
  const handleDeleteEntry = async () => {
    if (!selectedDate) return;
    
    if (!confirm(`Apakah Anda yakin ingin menghapus semua data trading untuk tanggal ${new Date(selectedDate).toLocaleDateString()}?`)) {
      return;
    }
    
    setIsLoading(true);
    try {
      // Find and delete ALL entries for this date (both manual and regular)
      const result = await journalService.getAccountEntries(selectedAccountId);
      if (result.success && result.entries) {
        const entriesToDelete = result.entries.filter(entry => entry.date === selectedDate);
        
        if (entriesToDelete.length === 0) {
          alert('Tidak ada data untuk dihapus pada tanggal ini.');
          setIsLoading(false);
          return;
        }
        
        // Delete all entries for this date
        for (const entry of entriesToDelete) {
          const deleteResult = await journalService.deleteEntry(entry.id);
          if (!deleteResult.success) {
            throw new Error(`Failed to delete entry: ${deleteResult.error}`);
          }
        }
        
        // Reload calendar data
        await loadCalendarData();
        alert(`Berhasil menghapus ${entriesToDelete.length} entry untuk tanggal ${new Date(selectedDate).toLocaleDateString()}`);
      }
      
      setIsEditing(false);
      setSelectedDate(null);
    } catch (error) {
      console.error('Error deleting entry:', error);
      alert('Gagal menghapus entry. Silakan coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  // Get entry for specific date
  const getEntryForDate = (day: number): CalendarEntry | null => {
    const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return calendarData[dateStr] || null;
  };

  // Calculate statistics
  const getStatistics = () => {
    const entries = Object.values(calendarData);
    const totalPnL = entries.reduce((sum, entry) => sum + entry.pnl, 0);
    const totalTrades = entries.reduce((sum, entry) => sum + entry.trades, 0);
    const profitEntries = entries.filter(entry => entry.pnl > 0);
    const lossEntries = entries.filter(entry => entry.pnl < 0);
    
    const profitTrades = profitEntries.reduce((sum, entry) => sum + entry.trades, 0);
    const lossTrades = lossEntries.reduce((sum, entry) => sum + entry.trades, 0);
    
    const avgWinningTrade = profitEntries.length > 0 ? profitEntries.reduce((sum, entry) => sum + entry.pnl, 0) / profitTrades : 0;
    const avgLosingTrade = lossEntries.length > 0 ? Math.abs(lossEntries.reduce((sum, entry) => sum + entry.pnl, 0)) / lossTrades : 0;
    
    const profitFactor = avgLosingTrade > 0 ? (avgWinningTrade * profitTrades) / (avgLosingTrade * lossTrades) : 0;
    
    const winRateByTrades = totalTrades > 0 ? (profitTrades / totalTrades) * 100 : 0;
    const winRateByDays = entries.length > 0 ? (profitEntries.length / entries.length) * 100 : 0;

    return {
      totalPnL,
      totalTrades,
      profitFactor,
      avgWinningTrade,
      avgLosingTrade,
      winRateByTrades,
      winRateByDays,
      profitTrades,
      lossTrades,
      profitDays: profitEntries.length,
      lossDays: lossEntries.length,
      totalDays: entries.length
    };
  };

  // Get chart data for cumulative P&L
  const getChartData = () => {
    const sortedEntries = Object.entries(calendarData)
      .sort(([a], [b]) => new Date(a).getTime() - new Date(b).getTime());
    
    let cumulative = 0;
    return sortedEntries.map(([date, entry]) => {
      cumulative += entry.pnl;
      return { date, pnl: entry.pnl, cumulative, trades: entry.trades };
    });
  };

  const stats = getStatistics();
  const chartData = getChartData();
  const days = getDaysInMonth();
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  if (!selectedAccountId) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <Calendar className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400 text-lg mb-2">Pilih akun trading terlebih dahulu</p>
          <p className="text-slate-500">Gunakan dropdown di sidebar untuk memilih akun</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Calendar PNL Heatmap</h1>
          <p className="text-slate-400">Trading performance analytics and calendar visualization</p>
        </div>
        <button
          onClick={() => setIsEditing(true)}
          disabled={isLoading}
          className="flex items-center gap-2 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-400 hover:to-purple-500 text-white px-4 py-2 rounded-xl font-medium transition-all duration-300"
        >
          <Plus className="w-4 h-4" />
          {isLoading ? 'Loading...' : 'Add Manual Entry'}
        </button>
      </div>

      {/* Enhanced Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total P&L */}
        <div className="bg-gradient-to-br from-slate-900/80 to-slate-800/60 backdrop-blur-sm border border-slate-600/40 rounded-2xl p-6 hover:border-cyan-400/50 transition-all duration-300 hover:shadow-lg hover:shadow-cyan-500/20">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-white" />
            </div>
            <h3 className="text-slate-300 text-sm font-medium">Total P&L</h3>
          </div>
          <div className={`text-2xl font-bold mb-1 ${stats.totalPnL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            ${stats.totalPnL.toFixed(2)}
          </div>
          <div className="text-slate-500 text-sm">Trades in total: {stats.totalTrades}</div>
        </div>

        {/* Profit Factor */}
        <div className="bg-gradient-to-br from-slate-900/80 to-slate-800/60 backdrop-blur-sm border border-slate-600/40 rounded-2xl p-6 hover:border-purple-400/50 transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/20">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-white" />
            </div>
            <h3 className="text-slate-300 text-sm font-medium">Profit factor</h3>
          </div>
          <div className="text-2xl font-bold text-white mb-1">
            {stats.profitFactor.toFixed(2)}
          </div>
          <div className="text-green-400 text-sm">+{(stats.profitFactor - 1).toFixed(2)}</div>
        </div>

        {/* Average Winning Trade */}
        <div className="bg-gradient-to-br from-slate-900/80 to-slate-800/60 backdrop-blur-sm border border-slate-600/40 rounded-2xl p-6 hover:border-green-400/50 transition-all duration-300 hover:shadow-lg hover:shadow-green-500/20">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-green-600 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-white" />
            </div>
            <h3 className="text-slate-300 text-sm font-medium">Average winning trade</h3>
          </div>
          <div className="text-2xl font-bold text-green-400 mb-1">
            ${stats.avgWinningTrade.toFixed(2)}
          </div>
          <div className="text-green-400 text-sm">▲ +{(stats.avgWinningTrade * 0.1).toFixed(2)}</div>
        </div>

        {/* Average Losing Trade */}
        <div className="bg-gradient-to-br from-slate-900/80 to-slate-800/60 backdrop-blur-sm border border-slate-600/40 rounded-2xl p-6 hover:border-red-400/50 transition-all duration-300 hover:shadow-lg hover:shadow-red-500/20">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-gradient-to-r from-red-500 to-red-600 rounded-xl flex items-center justify-center">
              <TrendingDown className="w-5 h-5 text-white" />
            </div>
            <h3 className="text-slate-300 text-sm font-medium">Average losing trade</h3>
          </div>
          <div className="text-2xl font-bold text-red-400 mb-1">
            ${stats.avgLosingTrade.toFixed(2)}
          </div>
          <div className="text-red-400 text-sm">▼ -{(stats.avgLosingTrade * 0.2).toFixed(2)}</div>
        </div>
      </div>

      {/* Charts and Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Enhanced Donut Charts */}
        <div className="space-y-6">
          {/* Winning % By Trades */}
          <div className="bg-gradient-to-br from-slate-900/80 to-slate-800/60 backdrop-blur-sm border border-slate-600/40 rounded-2xl p-6 hover:border-green-400/50 transition-all duration-300">
            <div className="flex items-center gap-2 mb-4">
              <h3 className="text-white font-medium">Winning % By Trades</h3>
              <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs">?</span>
              </div>
            </div>
            <div className="flex items-center gap-6">
              <div className="relative">
                <svg width="100" height="100" className="transform -rotate-90">
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="none"
                    stroke="#ef4444"
                    strokeWidth="8"
                    strokeDasharray={`${(stats.lossTrades / stats.totalTrades) * 251.2} 251.2`}
                    strokeDashoffset="0"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="8"
                    strokeDasharray={`${(stats.profitTrades / stats.totalTrades) * 251.2} 251.2`}
                    strokeDashoffset={`-${(stats.lossTrades / stats.totalTrades) * 251.2}`}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div className="text-xl font-bold text-green-400">{stats.winRateByTrades.toFixed(0)}%</div>
                  <div className="text-xs text-slate-400">winrate</div>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded-sm"></div>
                  <span className="text-white font-bold">{stats.profitTrades}</span>
                  <span className="text-slate-400 text-sm">winners</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-red-500 rounded-sm"></div>
                  <span className="text-white font-bold">{stats.lossTrades}</span>
                  <span className="text-slate-400 text-sm">losers</span>
                </div>
              </div>
            </div>
          </div>

          {/* Winning % By Days */}
          <div className="bg-gradient-to-br from-slate-900/80 to-slate-800/60 backdrop-blur-sm border border-slate-600/40 rounded-2xl p-6 hover:border-blue-400/50 transition-all duration-300">
            <div className="flex items-center gap-2 mb-4">
              <h3 className="text-white font-medium">Winning % By Days</h3>
              <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs">?</span>
              </div>
            </div>
            <div className="flex items-center gap-6">
              <div className="relative">
                <svg width="100" height="100" className="transform -rotate-90">
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="none"
                    stroke="#ef4444"
                    strokeWidth="8"
                    strokeDasharray={`${(stats.lossDays / stats.totalDays) * 251.2} 251.2`}
                    strokeDashoffset="0"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="8"
                    strokeDasharray={`${(stats.profitDays / stats.totalDays) * 251.2} 251.2`}
                    strokeDashoffset={`-${(stats.lossDays / stats.totalDays) * 251.2}`}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div className="text-xl font-bold text-green-400">{stats.winRateByDays.toFixed(0)}%</div>
                  <div className="text-xs text-slate-400">winrate</div>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded-sm"></div>
                  <span className="text-white font-bold">{stats.profitDays}</span>
                  <span className="text-slate-400 text-sm">winners</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-red-500 rounded-sm"></div>
                  <span className="text-white font-bold">{stats.lossDays}</span>
                  <span className="text-slate-400 text-sm">losers</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Enhanced Area Chart */}
        <div className="lg:col-span-2">
          <div className="bg-gradient-to-br from-slate-900/80 to-slate-800/60 backdrop-blur-sm border border-slate-600/40 rounded-2xl p-6 hover:border-cyan-400/50 transition-all duration-300">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                <button className="text-white font-medium border-b-2 border-white pb-1">
                  Daily Net cumulative P&L
                </button>
                <button className="text-slate-400 font-medium pb-1">
                  Net daily P&L
                </button>
              </div>
              <div className="flex items-center gap-2 bg-slate-700/50 rounded-full px-3 py-1">
                <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                <span className="text-slate-300 text-sm">6+</span>
              </div>
            </div>
            
            {/* Area Chart */}
            <div className="h-64 relative">
              {chartData.length > 1 ? (
                <svg className="w-full h-full" viewBox="0 0 800 200">
                  <defs>
                    <linearGradient id="areaGradientPositive" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#10b981" stopOpacity="0.3"/>
                      <stop offset="100%" stopColor="#10b981" stopOpacity="0.1"/>
                    </linearGradient>
                    <linearGradient id="areaGradientNegative" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#ef4444" stopOpacity="0.3"/>
                      <stop offset="100%" stopColor="#ef4444" stopOpacity="0.1"/>
                    </linearGradient>
                    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                      <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                      <feMerge> 
                        <feMergeNode in="coloredBlur"/>
                        <feMergeNode in="SourceGraphic"/>
                      </feMerge>
                    </filter>
                  </defs>
                  
                  {/* Grid lines */}
                  {[-2000, -1000, 0, 1000, 2000].map((value, index) => {
                    const y = 100 + (value / 2000) * -80;
                    return (
                      <g key={value}>
                        <line x1="0" y1={y} x2="800" y2={y} stroke="#374151" strokeWidth="0.5" opacity="0.3" />
                        <text x="10" y={y - 5} fill="#6b7280" fontSize="12">${value}</text>
                      </g>
                    );
                  })}
                  
                  {(() => {
                    const minValue = Math.min(...chartData.map(d => d.cumulative));
                    const maxValue = Math.max(...chartData.map(d => d.cumulative));
                    const range = maxValue - minValue || 1;
                    
                    const points = chartData.map((data, index) => {
                      const x = (index / (chartData.length - 1)) * 780 + 10;
                      const y = 180 - ((data.cumulative - minValue) / range) * 160;
                      return { x, y, cumulative: data.cumulative, pnl: data.pnl };
                    });
                    
                    // Split into positive and negative areas
                    const zeroY = 180 - ((0 - minValue) / range) * 160;
                    
                    return (
                      <>
                        {/* Positive area */}
                        <path
                          d={`M ${points[0].x} ${zeroY} ${points.map(p => `L ${p.x} ${p.y < zeroY ? p.y : zeroY}`).join(' ')} L ${points[points.length - 1].x} ${zeroY} Z`}
                          fill="url(#areaGradientPositive)"
                        />
                        
                        {/* Negative area */}
                        <path
                          d={`M ${points[0].x} ${zeroY} ${points.map(p => `L ${p.x} ${p.y > zeroY ? p.y : zeroY}`).join(' ')} L ${points[points.length - 1].x} ${zeroY} Z`}
                          fill="url(#areaGradientNegative)"
                        />
                        
                        {/* Main line with glow */}
                        <path
                          d={`M ${points.map(p => `${p.x} ${p.y}`).join(' L ')}`}
                          fill="none"
                          stroke="#10b981"
                          strokeWidth="3"
                          filter="url(#glow)"
                        />
                      </>
                    );
                  })()}
                </svg>
              ) : (
                <div className="flex items-center justify-center h-full">
                  <p className="text-slate-400">Add more trading data to see the chart</p>
                </div>
              )}
            </div>
            
            {/* Date labels */}
            <div className="flex justify-between text-slate-400 text-sm mt-4">
              <span>03/31/2021</span>
              <span>04/31/2021</span>
              <span>05/31/2021</span>
              <span>06/31/2021</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Weekly Heatmap */}
        <div className="lg:col-span-1">
          <WeeklyHeatmap 
            selectedAccountId={selectedAccountId}
            onWeekClick={handleWeekFilter}
          />
        </div>

        {/* Main Calendar */}
        <div className="lg:col-span-2 bg-gradient-to-br from-slate-900/80 to-slate-800/60 backdrop-blur-sm border border-slate-600/40 rounded-2xl p-6 hover:border-cyan-400/50 transition-all duration-300">
        {/* Calendar Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
            </h2>
            <button
              onClick={() => setShowQuickPicker(true)}
              className="flex items-center gap-2 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-400 hover:to-purple-500 text-white px-4 py-2 rounded-xl font-medium transition-all duration-300 hover:scale-105"
              title="Quick Date Picker"
            >
              <Clock className="w-4 h-4" />
              <span className="hidden sm:inline">Quick Pick</span>
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
              className="p-2 text-slate-400 hover:text-white transition-colors duration-300"
            >
              ←
            </button>
            <button
              onClick={() => setCurrentMonth(new Date())}
              className="px-4 py-2 bg-slate-700/50 hover:bg-slate-600/50 rounded-lg text-slate-300 transition-colors duration-300"
            >
              Today
            </button>
            <button
              onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
              className="p-2 text-slate-400 hover:text-white transition-colors duration-300"
            >
              →
            </button>
          </div>
        </div>

        {/* Days of Week Header */}
        <div className="grid grid-cols-7 gap-2 mb-3">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="text-center text-slate-400 font-medium py-2 text-sm">
              {day}
            </div>
          ))}
        </div>

        {/* Optimized Calendar Grid */}
        <div className="grid grid-cols-7 gap-2 max-w-3xl mx-auto">
          {days.map((day, index) => {
            if (day === null) {
              return <div key={index} className="aspect-square"></div>;
            }

            const entry = getEntryForDate(day);
            const today = new Date();
            const isToday = today.getDate() === day && 
                           today.getMonth() === currentMonth.getMonth() && 
                           today.getFullYear() === currentMonth.getFullYear();

            let bgColor = 'bg-slate-800/30 hover:bg-slate-700/50';
            let textColor = 'text-slate-500';
            let borderColor = 'border-slate-600/30';

            if (entry) {
              if (entry.pnl > 0) {
                // Enhanced green for profit - more vibrant
                bgColor = 'bg-green-600 hover:bg-green-500 shadow-lg shadow-green-500/30';
                textColor = 'text-white';
                borderColor = 'border-green-400';
              } else if (entry.pnl < 0) {
                // Enhanced red for loss - more vibrant
                bgColor = 'bg-red-600 hover:bg-red-500 shadow-lg shadow-red-500/30';
                textColor = 'text-white';
                borderColor = 'border-red-400';
              } else {
                // Enhanced yellow for break-even - more vibrant
                bgColor = 'bg-yellow-600 hover:bg-yellow-500 shadow-lg shadow-yellow-500/30';
                textColor = 'text-white';
                borderColor = 'border-yellow-400';
              }
            } else {
              bgColor = 'bg-slate-800/40 hover:bg-slate-700/60 border border-slate-600/40';
              textColor = 'text-slate-400';
            }

            return (
              <div
                key={day}
                onClick={() => handleDateClick(day)}
                className={`aspect-square ${bgColor} border-2 ${borderColor} rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all duration-300 hover:scale-105 relative min-h-[70px] ${
                  isToday ? 'ring-2 ring-cyan-400 ring-offset-2 ring-offset-slate-900' : ''
                }`}
                title={entry ? `${entry.trades} trades, $${entry.pnl.toFixed(2)}` : `Add entry for ${day}`}
              >
                <span className={`text-sm font-bold ${textColor} ${entry ? 'mb-1' : ''}`}>{day}</span>
                {entry && (
                  <>
                    <span className={`text-xs ${textColor} font-bold leading-tight`}>
                      {entry.pnl > 0 ? '+' : ''}${Math.abs(entry.pnl) < 1000 ? entry.pnl.toFixed(0) : (entry.pnl/1000).toFixed(1) + 'k'}
                    </span>
                    <span className={`text-xs ${textColor} opacity-80 leading-tight`}>
                      {entry.trades}T
                    </span>
                  </>
                )}
                {isToday && (
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-cyan-400 rounded-full animate-pulse"></div>
                )}
              </div>
            );
          })}
        </div>
      </div>
      </div>

      {/* Quick Date Picker Modal */}
      <QuickDatePicker
        isOpen={showQuickPicker}
        onClose={() => setShowQuickPicker(false)}
        onDateSelect={(date) => {
          const selectedDate = new Date(date);
          setCurrentMonth(selectedDate);
          handleDateClick(selectedDate.getDate());
        }}
        selectedAccountId={selectedAccountId}
        currentDate={selectedDate}
      />

      {/* Enhanced Edit Modal */}
      {isEditing && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gradient-to-br from-slate-900/95 to-slate-800/90 backdrop-blur-sm border border-slate-600/50 rounded-2xl p-8 max-w-md w-full shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">
                {selectedDate ? `Edit ${new Date(selectedDate).toLocaleDateString()}` : 'Add Entry'}
              </h3>
              <button
                onClick={() => setIsEditing(false)}
                disabled={isLoading}
                className="text-slate-400 hover:text-white transition-colors duration-300"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-6">
              {/* PNL Input */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Profit/Loss ($)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={editForm.pnl}
                  onChange={(e) => setEditForm(prev => ({ ...prev, pnl: e.target.value }))}
                  className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white placeholder-slate-400 focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
                  placeholder="Enter P&L amount"
                />
              </div>

              {/* Trades Input */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Number of Trades
                </label>
                <input
                  type="number"
                  min="1"
                  value={editForm.trades}
                  onChange={(e) => setEditForm(prev => ({ ...prev, trades: e.target.value }))}
                  className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white placeholder-slate-400 focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
                  placeholder="Number of trades"
                />
              </div>

              {/* Notes Input */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Notes (Optional)
                </label>
                <textarea
                  value={editForm.notes}
                  onChange={(e) => setEditForm(prev => ({ ...prev, notes: e.target.value }))}
                  rows={3}
                  className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white placeholder-slate-400 focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 resize-none"
                  placeholder="Add notes about this trading day..."
                />
              </div>

              {/* Enhanced Action Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={handleSaveEntry}
                  disabled={isLoading}
                  className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-white py-3 px-6 rounded-xl font-medium transition-all duration-300 hover:scale-105 disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  {isLoading ? 'Saving...' : 'Save Entry'}
                </button>
                {selectedDate && calendarData[selectedDate] && (
                  <button
                    onClick={handleDeleteEntry}
                    disabled={isLoading}
                    className="flex items-center justify-center gap-2 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-400 hover:to-red-500 text-white py-3 px-4 rounded-xl font-medium transition-all duration-300 hover:scale-105 disabled:opacity-50"
                  >
                    <Trash2 className="w-4 h-4" />
                    {isLoading ? 'Deleting...' : 'Delete'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
      </div>
    </>
  );
};

export default CalendarPNL;