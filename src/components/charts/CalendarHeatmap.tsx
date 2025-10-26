import React, { useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { DailyPnLData } from '../../utils/chartUtils';

interface CalendarHeatmapProps {
  data: Record<string, DailyPnLData>;
  title: string;
  isLoading?: boolean;
}

const CalendarHeatmap: React.FC<CalendarHeatmapProps> = ({ 
  data, 
  title, 
  isLoading = false 
}) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  if (isLoading) {
    return (
      <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6">
        <h3 className="text-lg font-bold text-white mb-4">{title}</h3>
        <div className="h-64 flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <div className="w-8 h-8 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-slate-400">Loading Data...</p>
          </div>
        </div>
      </div>
    );
  }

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
  const getEntryForDate = (day: number): DailyPnLData | null => {
    const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return data[dateStr] || null;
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
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  const today = new Date();
  const isCurrentMonth = today.getMonth() === currentMonth.getMonth() && 
                         today.getFullYear() === currentMonth.getFullYear();

  // Calculate monthly statistics
  const monthlyEntries = Object.values(data).filter(entry => {
    const entryDate = new Date(entry.date);
    return entryDate.getMonth() === currentMonth.getMonth() && 
           entryDate.getFullYear() === currentMonth.getFullYear();
  });

  const monthlyStats = {
    totalPnL: monthlyEntries.reduce((sum, entry) => sum + entry.pnl, 0),
    totalTrades: monthlyEntries.reduce((sum, entry) => sum + entry.trades, 0),
    profitDays: monthlyEntries.filter(entry => entry.pnl > 0).length,
    lossDays: monthlyEntries.filter(entry => entry.pnl < 0).length,
    tradingDays: monthlyEntries.length
  };

  return (
    <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6 hover:border-cyan-400/30 transition-all duration-300">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <Calendar className="w-5 h-5 text-cyan-400" />
          {title}
        </h3>
        
        {/* Month Navigation */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigateMonth('prev')}
            className="p-2 text-slate-400 hover:text-white transition-colors duration-300"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          
          <span className="text-white font-medium text-sm min-w-[140px] text-center">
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

      {/* Monthly Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-slate-800/30 rounded-xl p-3">
          <p className="text-slate-400 text-xs">Total P&L</p>
          <p className={`text-lg font-bold ${monthlyStats.totalPnL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            ${monthlyStats.totalPnL.toFixed(2)}
          </p>
        </div>
        <div className="bg-slate-800/30 rounded-xl p-3">
          <p className="text-slate-400 text-xs">Total Trades</p>
          <p className="text-white text-lg font-bold">{monthlyStats.totalTrades}</p>
        </div>
        <div className="bg-slate-800/30 rounded-xl p-3">
          <p className="text-slate-400 text-xs">Profit Days</p>
          <p className="text-green-400 text-lg font-bold">{monthlyStats.profitDays}</p>
        </div>
        <div className="bg-slate-800/30 rounded-xl p-3">
          <p className="text-slate-400 text-xs">Loss Days</p>
          <p className="text-red-400 text-lg font-bold">{monthlyStats.lossDays}</p>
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

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-2">
        {days.map((day, index) => {
          if (day === null) {
            return <div key={`empty-${index}`} className="aspect-square"></div>;
          }

          const entry = getEntryForDate(day);
          const isToday = isCurrentMonth && today.getDate() === day;

          let bgColor = 'bg-slate-800/40 hover:bg-slate-700/60';
          let textColor = 'text-slate-400';
          let borderColor = 'border-slate-600/40';

          if (entry) {
            if (entry.status === 'profit') {
              // Intensity based on P&L amount
              const intensity = Math.min(Math.abs(entry.pnl) / 100, 1); // Max intensity at $100
              const opacity = Math.max(0.3, intensity);
              bgColor = `bg-green-600 hover:bg-green-500`;
              textColor = 'text-white';
              borderColor = 'border-green-400';
            } else if (entry.status === 'loss') {
              const intensity = Math.min(Math.abs(entry.pnl) / 100, 1);
              const opacity = Math.max(0.3, intensity);
              bgColor = `bg-red-600 hover:bg-red-500`;
              textColor = 'text-white';
              borderColor = 'border-red-400';
            } else {
              bgColor = 'bg-yellow-600 hover:bg-yellow-500';
              textColor = 'text-white';
              borderColor = 'border-yellow-400';
            }
          }

          return (
            <div
              key={`calendar-day-${index}-${day}`}
              className={`aspect-square ${bgColor} border-2 ${borderColor} rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all duration-300 hover:scale-105 relative min-h-[60px] ${
                isToday ? 'ring-2 ring-cyan-400 ring-offset-2 ring-offset-slate-900' : ''
              }`}
              title={entry ? 
                `Tanggal: ${day}
P&L: $${entry.pnl.toFixed(2)}
Trades: ${entry.trades}
Status: ${entry.status === 'profit' ? 'Profit' : entry.status === 'loss' ? 'Loss' : 'Break-even'}` 
                : `${day} - Tidak ada trading`
              }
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

      {/* Legend */}
      <div className="flex items-center justify-center gap-6 mt-6 pt-4 border-t border-slate-700/30">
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
          <span className="text-slate-400 text-sm">Tidak ada trading</span>
        </div>
      </div>
    </div>
  );
};

export default CalendarHeatmap;