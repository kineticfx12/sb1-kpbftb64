import React, { useState, useEffect } from 'react';
import { Calendar, ChevronLeft, ChevronRight, BarChart3, TrendingUp, TrendingDown } from 'lucide-react';
import { journalService, JournalEntry } from '../../lib/supabase';
import { calendarUtils, WeeklyData, MonthlyStats } from '../../utils/calendarUtils';
import PnLWeekModal from './PnLWeekModal';

interface WeeklyHeatmapProps {
  selectedAccountId: string;
  onWeekClick?: (startDate: string, endDate: string) => void;
}

const WeeklyHeatmap: React.FC<WeeklyHeatmapProps> = ({ 
  selectedAccountId, 
  onWeekClick 
}) => {
  const [weeklyData, setWeeklyData] = useState<WeeklyData[]>([]);
  const [monthlyStats, setMonthlyStats] = useState<MonthlyStats>({
    totalPnL: 0,
    totalTrades: 0,
    profitWeeks: 0,
    lossWeeks: 0,
    bestWeek: 0,
    worstWeek: 0,
    avgWeeklyPnL: 0
  });
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [isLoading, setIsLoading] = useState(true);
  const [selectedWeek, setSelectedWeek] = useState<WeeklyData | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Load weekly data from database
  useEffect(() => {
    if (selectedAccountId) {
      loadWeeklyData();
    }
  }, [selectedAccountId, currentMonth]);

  const loadWeeklyData = async () => {
    if (!selectedAccountId) return;
    
    setIsLoading(true);
    try {
      // Load all entries for the selected account
      const result = await journalService.getAccountEntries(selectedAccountId);
      
      if (result.success && result.entries) {
        // Filter entries for current month
        const year = currentMonth.getFullYear();
        const month = currentMonth.getMonth();
        
        const monthEntries = result.entries.filter(entry => {
          const entryDate = new Date(entry.date);
          return entryDate.getFullYear() === year && entryDate.getMonth() === month;
        });

        // Process weekly data
        const processedWeeklyData = calendarUtils.processWeeklyData(monthEntries, year, month);
        setWeeklyData(processedWeeklyData);

        // Calculate monthly statistics
        const stats = calendarUtils.calculateMonthlyStats(processedWeeklyData);
        setMonthlyStats(stats);
      }
    } catch (error) {
      console.error('Error loading weekly data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Navigate months
  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentMonth(prev => {
      const newDate = new Date(prev);
      if (direction === 'prev') {
        newDate.setMonth(prev.getMonth() - 1);
      } else {
        newDate.setMonth(prev.getMonth() + 1);
      }
      return newDate;
    });
  };

  // Handle week click
  const handleWeekClick = (week: WeeklyData) => {
    if (week.totalTrades === 0) return;
    
    setSelectedWeek(week);
    setIsModalOpen(true);
    
    // Trigger filter on main calendar if callback provided
    if (onWeekClick) {
      onWeekClick(week.startDate, week.endDate);
    }
  };

  const monthName = calendarUtils.getMonthName(currentMonth.getMonth());
  const year = currentMonth.getFullYear();

  if (!selectedAccountId) {
    return (
      <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6">
        <div className="flex items-center justify-center h-48">
          <div className="text-center">
            <Calendar className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <p className="text-slate-400">Pilih akun trading terlebih dahulu</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6 hover:border-cyan-400/30 transition-all duration-300">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Calendar className="w-5 h-5 text-cyan-400" />
            Weekly P&L Heatmap
          </h3>
          
          {/* Month Navigation */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigateMonth('prev')}
              disabled={isLoading}
              className="p-2 text-slate-400 hover:text-white transition-colors duration-300 disabled:opacity-50"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            
            <span className="text-white font-medium text-sm min-w-[120px] text-center">
              {monthName} {year}
            </span>
            
            <button
              onClick={() => navigateMonth('next')}
              disabled={isLoading}
              className="p-2 text-slate-400 hover:text-white transition-colors duration-300 disabled:opacity-50"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Monthly Statistics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <div className="bg-slate-800/30 rounded-xl p-3">
            <p className="text-slate-400 text-xs">Total P&L</p>
            <p className={`text-lg font-bold ${monthlyStats.totalPnL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {calendarUtils.formatCurrency(monthlyStats.totalPnL)}
            </p>
          </div>
          <div className="bg-slate-800/30 rounded-xl p-3">
            <p className="text-slate-400 text-xs">Total Trades</p>
            <p className="text-white text-lg font-bold">{monthlyStats.totalTrades}</p>
          </div>
          <div className="bg-slate-800/30 rounded-xl p-3">
            <p className="text-slate-400 text-xs">Profit Weeks</p>
            <p className="text-green-400 text-lg font-bold">{monthlyStats.profitWeeks}</p>
          </div>
          <div className="bg-slate-800/30 rounded-xl p-3">
            <p className="text-slate-400 text-xs">Best Week</p>
            <p className="text-green-400 text-lg font-bold">
              {calendarUtils.formatCurrency(monthlyStats.bestWeek)}
            </p>
          </div>
        </div>

        {/* Loading State */}
        {isLoading ? (
          <div className="flex items-center justify-center h-32">
            <div className="flex flex-col items-center gap-3">
              <div className="w-6 h-6 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-slate-400 text-sm">Loading Data...</p>
            </div>
          </div>
        ) : (
          <>
            {/* Weekly Heatmap Grid */}
            <div className="grid grid-cols-1 gap-4">
              {weeklyData.map((week, index) => {
                const colorClass = calendarUtils.getWeekColorClass(week.status, week.intensity);
                
                return (
                  <div
                    key={week.weekNumber}
                    onClick={() => handleWeekClick(week)}
                    className={`group relative ${colorClass} rounded-xl p-4 cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-lg min-h-[80px] flex items-center justify-between ${
                      week.totalTrades === 0 ? 'cursor-default' : 'hover:shadow-cyan-500/20'
                    }`}
                    title={week.totalTrades > 0 ? 
                      `${week.weekLabel}
Periode: ${calendarUtils.getDateRangeString(week.startDate, week.endDate)}
Total P&L: ${calendarUtils.formatCurrency(week.totalPnL)}
Trades: ${week.totalTrades}
Win Rate: ${calendarUtils.formatPercentage(week.winRate)}
Klik untuk detail` 
                      : `${week.weekLabel} - Tidak ada trading`
                    }
                  >
                    {/* Left Side - Week Info */}
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <p className="text-white font-bold text-lg">{week.weekLabel}</p>
                        {week.totalTrades > 0 && (
                          <span className="px-2 py-1 bg-white/20 rounded-full text-white text-xs font-medium">
                            {week.totalTrades} trades
                          </span>
                        )}
                      </div>
                      
                      <div className="text-white/60 text-sm">
                        {calendarUtils.getDateRangeString(week.startDate, week.endDate)}
                      </div>
                      
                      {week.totalTrades > 0 && (
                        <div className="text-white/80 text-xs mt-1">
                          {calendarUtils.formatPercentage(week.winRate)} WR
                        </div>
                      )}
                    </div>

                    {/* Right Side - P&L Amount */}
                    <div className="text-right">
                      {week.totalTrades > 0 ? (
                        <div className="text-white font-bold text-xl">
                          {week.totalPnL > 0 ? '+' : ''}
                          {Math.abs(week.totalPnL) < 1000 
                            ? calendarUtils.formatCurrency(week.totalPnL)
                            : `$${(week.totalPnL/1000).toFixed(1)}k`
                          }
                        </div>
                      ) : (
                        <div className="text-slate-400 text-sm">No trades</div>
                      )}
                    </div>

                    {/* Hover indicator */}
                    {week.totalTrades > 0 && (
                      <div className="absolute top-2 right-2 w-2 h-2 bg-white/60 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    )}
                    </div>
                );
              })}
            </div>

            {/* Legend */}
            <div className="flex items-center justify-center gap-6 mt-6 pt-4 border-t border-slate-700/30">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-green-600 border border-green-400 rounded-sm"></div>
                <span className="text-slate-400 text-sm">High Profit</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-green-800 border border-green-600 rounded-sm"></div>
                <span className="text-slate-400 text-sm">Low Profit</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-red-600 border border-red-400 rounded-sm"></div>
                <span className="text-slate-400 text-sm">High Loss</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-red-800 border border-red-600 rounded-sm"></div>
                <span className="text-slate-400 text-sm">Low Loss</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-slate-800 border border-slate-600 rounded-sm"></div>
                <span className="text-slate-400 text-sm">No Data</span>
              </div>
            </div>

            {/* No Data State */}
            {weeklyData.every(week => week.totalTrades === 0) && (
              <div className="text-center py-8">
                <BarChart3 className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                <p className="text-slate-400">Tidak ada data trading untuk {monthName} {year}</p>
                <p className="text-slate-500 text-sm">Tambahkan entry trading untuk melihat heatmap</p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Week Detail Modal */}
      <PnLWeekModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        weekData={selectedWeek}
      />
    </>
  );
};

export default WeeklyHeatmap;