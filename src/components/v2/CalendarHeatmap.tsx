import React, { useState, useEffect, useMemo } from 'react';
import { ChevronLeft, ChevronRight, TrendingUp, TrendingDown } from 'lucide-react';
import MonthYearPicker from './MonthYearPicker';

interface DayData {
  date: string;
  profit: number;
  trades: number;
  winRate: number;
}

interface CalendarHeatmapProps {
  data: DayData[];
  initialMonth?: Date;
}

const CalendarHeatmap: React.FC<CalendarHeatmapProps> = ({ data, initialMonth }) => {
  const [selectedMonth, setSelectedMonth] = useState(initialMonth || new Date());
  const [hoveredDay, setHoveredDay] = useState<DayData | null>(null);

  useEffect(() => {
    if (initialMonth) {
      setSelectedMonth(initialMonth);
    }
  }, [initialMonth]);

  const dataYears = useMemo(() => {
    const years = new Set<number>();
    data.forEach(d => {
      const year = new Date(d.date).getFullYear();
      years.add(year);
    });
    return Array.from(years);
  }, [data]);

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const getIntensityColor = (profit: number): string => {
    if (profit === 0) return 'bg-slate-100 border-slate-200';
    if (profit > 0) {
      if (profit > 1000) return 'bg-green-600 border-green-700';
      if (profit > 500) return 'bg-green-500 border-green-600';
      if (profit > 200) return 'bg-green-400 border-green-500';
      if (profit > 50) return 'bg-green-300 border-green-400';
      return 'bg-green-200 border-green-300';
    } else {
      if (profit < -1000) return 'bg-red-600 border-red-700';
      if (profit < -500) return 'bg-red-500 border-red-600';
      if (profit < -200) return 'bg-red-400 border-red-500';
      if (profit < -50) return 'bg-red-300 border-red-400';
      return 'bg-red-200 border-red-300';
    }
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    return { daysInMonth, startingDayOfWeek, year, month };
  };

  const renderCalendar = () => {
    const { daysInMonth, startingDayOfWeek, year, month } = getDaysInMonth(selectedMonth);
    const days = [];
    const dataMap = new Map(data.map(d => [d.date, d]));

    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(
        <div key={`empty-${i}`} className="aspect-square"></div>
      );
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const dayData = dataMap.get(dateStr);
      const profit = dayData?.profit || 0;
      const trades = dayData?.trades || 0;

      days.push(
        <div
          key={day}
          className={`aspect-square rounded-lg border-2 transition-all duration-200 cursor-pointer hover:scale-110 hover:shadow-lg relative group ${
            getIntensityColor(profit)
          }`}
          onMouseEnter={() => dayData && setHoveredDay(dayData)}
          onMouseLeave={() => setHoveredDay(null)}
        >
          <div className="flex items-center justify-center h-full">
            <span className={`text-xs font-semibold ${
              profit > 0 ? 'text-green-900' :
              profit < 0 ? 'text-red-900' :
              'text-slate-600'
            }`}>
              {day}
            </span>
          </div>
          {trades > 0 && (
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-blue-500 rounded-full text-white text-[8px] flex items-center justify-center font-bold border-2 border-white">
              {trades}
            </div>
          )}
        </div>
      );
    }

    return days;
  };

  const changeMonth = (direction: 'prev' | 'next') => {
    setSelectedMonth(prev => {
      const newDate = new Date(prev);
      if (direction === 'prev') {
        newDate.setMonth(prev.getMonth() - 1);
      } else {
        newDate.setMonth(prev.getMonth() + 1);
      }
      return newDate;
    });
  };

  const goToToday = () => {
    setSelectedMonth(new Date());
  };

  const monthStats = React.useMemo(() => {
    const { year, month } = getDaysInMonth(selectedMonth);
    const monthData = data.filter(d => {
      const date = new Date(d.date);
      return date.getFullYear() === year && date.getMonth() === month;
    });

    const totalProfit = monthData.reduce((sum, d) => sum + d.profit, 0);
    const totalTrades = monthData.reduce((sum, d) => sum + d.trades, 0);
    const profitableDays = monthData.filter(d => d.profit > 0).length;
    const losingDays = monthData.filter(d => d.profit < 0).length;
    const tradingDays = monthData.filter(d => d.trades > 0).length;

    return {
      totalProfit,
      totalTrades,
      profitableDays,
      losingDays,
      tradingDays,
      winRate: tradingDays > 0 ? (profitableDays / tradingDays) * 100 : 0
    };
  }, [data, selectedMonth]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            {months[selectedMonth.getMonth()]} {selectedMonth.getFullYear()}
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            {monthStats.tradingDays} trading days this month
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => changeMonth('prev')}
            className="p-2 rounded-lg bg-white/50 hover:bg-white/70 border border-slate-200 transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-slate-700" />
          </button>
          <MonthYearPicker
            selectedDate={selectedMonth}
            onDateChange={setSelectedMonth}
            dataYears={dataYears}
          />
          <button
            onClick={() => changeMonth('next')}
            className="p-2 rounded-lg bg-white/50 hover:bg-white/70 border border-slate-200 transition-colors"
          >
            <ChevronRight className="w-5 h-5 text-slate-700" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-600 mb-1">Total Profit</p>
              <p className={`text-xl font-bold ${
                monthStats.totalProfit >= 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                ${monthStats.totalProfit.toFixed(2)}
              </p>
            </div>
            <div className={`p-3 rounded-lg ${
              monthStats.totalProfit >= 0 ? 'bg-green-500' : 'bg-red-500'
            }`}>
              {monthStats.totalProfit >= 0 ? (
                <TrendingUp className="w-5 h-5 text-white" />
              ) : (
                <TrendingDown className="w-5 h-5 text-white" />
              )}
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-50 to-cyan-50 border border-blue-200 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-600 mb-1">Total Trades</p>
              <p className="text-xl font-bold text-blue-600">{monthStats.totalTrades}</p>
            </div>
            <div className="p-3 rounded-lg bg-blue-500">
              <span className="text-white font-bold text-lg">{monthStats.tradingDays}</span>
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-2">Days traded</p>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-200 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-600 mb-1">Win Rate</p>
              <p className="text-xl font-bold text-purple-600">
                {monthStats.winRate.toFixed(1)}%
              </p>
            </div>
            <div className="p-3 rounded-lg bg-purple-500">
              <span className="text-white font-bold text-sm">
                {monthStats.profitableDays}/{monthStats.tradingDays}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-50 to-amber-50 border border-orange-200 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-600 mb-1">Profitable Days</p>
              <p className="text-xl font-bold text-orange-600">{monthStats.profitableDays}</p>
            </div>
            <div className="p-3 rounded-lg bg-orange-500">
              <span className="text-white font-bold text-sm">
                {monthStats.losingDays} Loss
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="v2-glass-card">
        <div className="grid grid-cols-7 gap-2 mb-3">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="text-center text-xs font-semibold text-slate-600 py-2">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-2">
          {renderCalendar()}
        </div>

        <div className="mt-6 pt-4 border-t border-slate-200">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-slate-600 mb-2">Color Legend</p>
              <div className="flex items-center gap-2 flex-wrap">
                <div className="flex items-center gap-1">
                  <div className="w-4 h-4 rounded bg-slate-100 border-2 border-slate-200"></div>
                  <span className="text-xs text-slate-600">No Trade</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-4 h-4 rounded bg-green-200 border-2 border-green-300"></div>
                  <span className="text-xs text-slate-600">Small Profit</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-4 h-4 rounded bg-green-500 border-2 border-green-600"></div>
                  <span className="text-xs text-slate-600">Big Profit</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-4 h-4 rounded bg-red-200 border-2 border-red-300"></div>
                  <span className="text-xs text-slate-600">Small Loss</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-4 h-4 rounded bg-red-500 border-2 border-red-600"></div>
                  <span className="text-xs text-slate-600">Big Loss</span>
                </div>
              </div>
            </div>

            {hoveredDay && (
              <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-4 py-3 rounded-xl shadow-lg">
                <p className="text-xs opacity-90">{hoveredDay.date}</p>
                <p className="font-bold text-lg">
                  ${hoveredDay.profit >= 0 ? '+' : ''}{hoveredDay.profit.toFixed(2)}
                </p>
                <p className="text-xs opacity-90">
                  {hoveredDay.trades} {hoveredDay.trades === 1 ? 'trade' : 'trades'}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalendarHeatmap;
