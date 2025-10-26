import React, { useState, useEffect } from 'react';
import { Calendar, ChevronLeft, ChevronRight, X, Clock, Filter } from 'lucide-react';
import { journalService, JournalEntry } from '../../lib/supabase';

interface QuickDatePickerProps {
  isOpen: boolean;
  onClose: () => void;
  onDateSelect: (date: string) => void;
  selectedAccountId: string;
  currentDate?: string;
}

interface CalendarEntry {
  date: string;
  pnl: number;
  trades: number;
  status: 'profit' | 'loss' | 'breakeven';
}

const QuickDatePicker: React.FC<QuickDatePickerProps> = ({
  isOpen,
  onClose,
  onDateSelect,
  selectedAccountId,
  currentDate
}) => {
  const [calendarData, setCalendarData] = useState<{ [key: string]: CalendarEntry }>({});
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [availableYears, setAvailableYears] = useState<number[]>([]);
  const [availableMonths, setAvailableMonths] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen && selectedAccountId) {
      loadCalendarData();
      loadAvailableYearsMonths();
    }
  }, [isOpen, selectedAccountId, selectedYear, selectedMonth]);

  useEffect(() => {
    setCurrentMonth(new Date(selectedYear, selectedMonth));
  }, [selectedYear, selectedMonth]);

  const loadCalendarData = async () => {
    if (!selectedAccountId) return;
    
    setIsLoading(true);
    try {
      const result = await journalService.getAccountEntries(selectedAccountId);
      
      if (result.success && result.entries) {
        // Filter entries for selected year and month
        const filteredEntries = result.entries.filter(entry => {
          const entryDate = new Date(entry.date);
          return entryDate.getFullYear() === selectedYear && 
                 entryDate.getMonth() === selectedMonth;
        });

        // Group entries by date and calculate daily P&L
        const dailyData = filteredEntries.reduce((acc, entry) => {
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
          
          // Determine status based on total P&L
          if (acc[date].pnl > 0) {
            acc[date].status = 'profit';
          } else if (acc[date].pnl < 0) {
            acc[date].status = 'loss';
          } else {
            acc[date].status = 'breakeven';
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

  const loadAvailableYearsMonths = async () => {
    if (!selectedAccountId) return;
    
    try {
      const result = await journalService.getAccountEntries(selectedAccountId);
      
      if (result.success && result.entries) {
        // Get unique years
        const years = [...new Set(result.entries.map(entry => 
          new Date(entry.date).getFullYear()
        ))].sort((a, b) => b - a);
        
        // Get unique months for selected year
        const months = [...new Set(result.entries
          .filter(entry => new Date(entry.date).getFullYear() === selectedYear)
          .map(entry => new Date(entry.date).getMonth())
        )].sort((a, b) => a - b);
        
        setAvailableYears(years);
        setAvailableMonths(months);
      }
    } catch (error) {
      console.error('Error loading available dates:', error);
    }
  };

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

  const getEntryForDate = (day: number): CalendarEntry | null => {
    const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return calendarData[dateStr] || null;
  };

  const handleDateClick = (day: number) => {
    const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    onDateSelect(dateStr);
    onClose();
  };

  const handleYearChange = (year: number) => {
    setSelectedYear(year);
    // Reset to first available month of the year
    const result = journalService.getAccountEntries(selectedAccountId);
    result.then(res => {
      if (res.success && res.entries) {
        const monthsInYear = [...new Set(res.entries
          .filter(entry => new Date(entry.date).getFullYear() === year)
          .map(entry => new Date(entry.date).getMonth())
        )].sort((a, b) => a - b);
        
        if (monthsInYear.length > 0) {
          setSelectedMonth(monthsInYear[0]);
        }
      }
    });
  };

  const days = getDaysInMonth();
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const monthNamesIndo = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900/95 backdrop-blur-sm border border-slate-700/50 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-slate-900/95 backdrop-blur-xl border-b border-slate-700/50 p-6 rounded-t-2xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Calendar className="w-6 h-6 text-cyan-400" />
              <div>
                <h2 className="text-xl font-bold text-white">Quick Date Picker</h2>
                <p className="text-slate-400 text-sm">Pilih tanggal trading dengan cepat</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-700/50 rounded-lg transition-all duration-300"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Year and Month Selectors */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Year Selector */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-3">
                <Clock className="w-4 h-4 inline mr-2" />
                Pilih Tahun
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-32 overflow-y-auto">
                {availableYears.map(year => (
                  <button
                    key={year}
                    onClick={() => handleYearChange(year)}
                    className={`p-3 rounded-xl font-medium transition-all duration-300 hover:scale-105 ${
                      selectedYear === year
                        ? 'bg-gradient-to-r from-cyan-400 to-blue-500 text-white shadow-lg'
                        : 'bg-slate-800/50 text-slate-300 hover:bg-slate-700/50 hover:text-white border border-slate-600/30'
                    }`}
                  >
                    {year}
                  </button>
                ))}
              </div>
            </div>

            {/* Month Selector */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-3">
                <Filter className="w-4 h-4 inline mr-2" />
                Pilih Bulan
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-32 overflow-y-auto">
                {availableMonths.map(month => (
                  <button
                    key={month}
                    onClick={() => setSelectedMonth(month)}
                    className={`p-3 rounded-xl font-medium transition-all duration-300 hover:scale-105 text-sm ${
                      selectedMonth === month
                        ? 'bg-gradient-to-r from-green-400 to-green-500 text-white shadow-lg'
                        : 'bg-slate-800/50 text-slate-300 hover:bg-slate-700/50 hover:text-white border border-slate-600/30'
                    }`}
                  >
                    {monthNamesIndo[month]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Calendar Header */}
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-white">
              {monthNamesIndo[currentMonth.getMonth()]} {currentMonth.getFullYear()}
            </h3>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
                className="p-2 text-slate-400 hover:text-white transition-colors duration-300"
              >
                <ChevronLeft className="w-4 h-4" />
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
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Days of Week Header */}
          <div className="grid grid-cols-7 gap-2 mb-3">
            {['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map(day => (
              <div key={day} className="text-center text-slate-400 font-medium py-2 text-sm">
                {day}
              </div>
            ))}
          </div>

          {/* Loading State */}
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="flex flex-col items-center gap-4">
                <div className="w-8 h-8 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-slate-400">Loading calendar data...</p>
              </div>
            </div>
          ) : (
            /* Calendar Grid */
            <div className="grid grid-cols-7 gap-2">
              {days.map((day, index) => {
                if (day === null) {
                  return <div key={index} className="aspect-square"></div>;
                }

                const entry = getEntryForDate(day);
                const today = new Date();
                const isToday = today.getDate() === day && 
                               today.getMonth() === currentMonth.getMonth() && 
                               today.getFullYear() === currentMonth.getFullYear();

                const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                const isSelected = currentDate === dateStr;

                let bgColor = 'bg-slate-800/40 hover:bg-slate-700/60';
                let textColor = 'text-slate-400';
                let borderColor = 'border-slate-600/40';

                if (entry) {
                  if (entry.pnl > 0) {
                    // Enhanced green for profit
                    bgColor = 'bg-green-600 hover:bg-green-500 shadow-lg shadow-green-500/30';
                    textColor = 'text-white';
                    borderColor = 'border-green-400';
                  } else if (entry.pnl < 0) {
                    // Enhanced red for loss
                    bgColor = 'bg-red-600 hover:bg-red-500 shadow-lg shadow-red-500/30';
                    textColor = 'text-white';
                    borderColor = 'border-red-400';
                  } else {
                    // Enhanced yellow for break-even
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
                    } ${
                      isSelected ? 'ring-2 ring-purple-400 ring-offset-2 ring-offset-slate-900' : ''
                    }`}
                    title={entry ? `${entry.trades} trades, $${entry.pnl.toFixed(2)}` : `Select ${day}`}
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
                    {isSelected && (
                      <div className="absolute -top-1 -left-1 w-3 h-3 bg-purple-400 rounded-full animate-pulse"></div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Quick Actions */}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-4 border-t border-slate-700/30">
            <button
              onClick={() => {
                const today = new Date();
                const todayStr = today.toISOString().split('T')[0];
                onDateSelect(todayStr);
                onClose();
              }}
              className="bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300 hover:scale-105"
            >
              Pilih Hari Ini
            </button>
            
            <button
              onClick={() => {
                const yesterday = new Date();
                yesterday.setDate(yesterday.getDate() - 1);
                const yesterdayStr = yesterday.toISOString().split('T')[0];
                onDateSelect(yesterdayStr);
                onClose();
              }}
              className="bg-slate-700/50 hover:bg-slate-600/50 text-slate-300 hover:text-white px-6 py-3 rounded-xl font-medium transition-all duration-300"
            >
              Kemarin
            </button>
            
            <button
              onClick={() => {
                const firstDayOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
                const firstDayStr = firstDayOfMonth.toISOString().split('T')[0];
                onDateSelect(firstDayStr);
                onClose();
              }}
              className="bg-slate-700/50 hover:bg-slate-600/50 text-slate-300 hover:text-white px-6 py-3 rounded-xl font-medium transition-all duration-300"
            >
              Awal Bulan
            </button>
          </div>

          {/* Legend */}
          <div className="flex items-center justify-center gap-6 pt-4 border-t border-slate-700/30">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-green-600 border border-green-400 rounded-sm"></div>
              <span className="text-slate-400 text-sm">Profit</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-red-600 border border-red-400 rounded-sm"></div>
              <span className="text-slate-400 text-sm">Loss</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-yellow-600 border border-yellow-400 rounded-sm"></div>
              <span className="text-slate-400 text-sm">Break-even</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-slate-800 border border-slate-600 rounded-sm"></div>
              <span className="text-slate-400 text-sm">No Data</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuickDatePicker;