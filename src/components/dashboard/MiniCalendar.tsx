import React, { useState, useEffect } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { journalService, JournalEntry } from '../../lib/supabase';
import WeeklyHeatmap from '../calendar/WeeklyHeatmap';

interface CalendarEntry {
  date: string;
  pnl: number;
  trades: number;
  status: 'profit' | 'loss' | 'breakeven';
}

interface MiniCalendarProps {
  selectedAccountId: string;
}

const MiniCalendar: React.FC<MiniCalendarProps> = ({ selectedAccountId }) => {
  const [calendarData, setCalendarData] = useState<{ [key: string]: CalendarEntry }>({});
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [isLoading, setIsLoading] = useState(true);

  // Load calendar data from database
  useEffect(() => {
    if (selectedAccountId) {
      loadCalendarData();
    }
  }, [selectedAccountId, currentMonth]);

  const loadCalendarData = async () => {
    if (!selectedAccountId) return;
    
    setIsLoading(true);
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
    
    setIsLoading(false);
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

  // Get entry for specific date
  const getEntryForDate = (day: number): CalendarEntry | null => {
    const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return calendarData[dateStr] || null;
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

  const days = getDaysInMonth();
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const today = new Date();
  const isCurrentMonth = today.getMonth() === currentMonth.getMonth() && 
                         today.getFullYear() === currentMonth.getFullYear();

  return (
    <div className="space-y-6">
      {/* Weekly Heatmap */}
      <WeeklyHeatmap selectedAccountId={selectedAccountId} />
      
      {/* Mini Calendar */}
      <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Calendar className="w-6 h-6 text-cyan-400" />
          Calendar PNL
        </h2>
        
        {/* Month Navigation */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigateMonth('prev')}
            className="p-2 text-slate-400 hover:text-white transition-colors duration-300"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          
          <span className="text-white font-medium text-sm min-w-[120px] text-center">
            {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
          </span>
          
          <button
            onClick={() => navigateMonth('next')}
            className="p-2 text-slate-400 hover:text-white transition-colors duration-300"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-4 h-4 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <>
          {/* Days of Week Header */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="text-center text-slate-400 font-medium py-2 text-sm">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1">
            {days.map((day, index) => {
              if (day === null) {
                return <div key={index} className="aspect-square"></div>;
              }

              const entry = getEntryForDate(day);
              const isToday = isCurrentMonth && today.getDate() === day;

              let bgColor = 'bg-slate-800/50 hover:bg-slate-700/60';
              let textColor = 'text-slate-400';
              let borderColor = '';

              if (entry) {
                if (entry.status === 'profit') {
                  // Dark green for profit - matching the reference image
                  bgColor = 'bg-green-700 hover:bg-green-600 border-2 border-green-500';
                  textColor = 'text-white';
                } else if (entry.status === 'loss') {
                  // Dark red for loss - matching the reference image
                  bgColor = 'bg-red-800 hover:bg-red-700 border-2 border-red-600';
                  textColor = 'text-white';
                } else {
                  // Dark yellow for break-even
                  bgColor = 'bg-yellow-700 hover:bg-yellow-600 border-2 border-yellow-500';
                  textColor = 'text-white';
                }
              } else {
                bgColor = 'bg-slate-800/50 hover:bg-slate-700/60 border border-slate-600/30';
              }

              return (
                <div
                  key={day}
                  className={`aspect-square ${bgColor} rounded-lg flex flex-col items-center justify-center cursor-pointer transition-all duration-300 hover:scale-105 relative ${
                    isToday ? 'ring-2 ring-cyan-400' : ''
                  }`}
                  title={entry ? `${entry.trades} trades, $${entry.pnl.toFixed(2)}` : `${day}`}
                >
                  <span className={`text-sm font-medium ${textColor}`}>{day}</span>

                  {/* Today indicator */}
                  {isToday && (
                    <div className="absolute -top-1 -right-1 w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex items-center justify-center gap-4 mt-4 pt-3 border-t border-slate-700/30">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-green-700 border border-green-500 rounded-sm"></div>
              <span className="text-slate-400 text-xs">Profit</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-red-800 border border-red-600 rounded-sm"></div>
              <span className="text-slate-400 text-xs">Loss</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-yellow-700 border border-yellow-500 rounded-sm"></div>
              <span className="text-slate-400 text-xs">Break-even</span>
            </div>
          </div>
        </>
      )}
    </div>
    </div>
  );
};

export default MiniCalendar;