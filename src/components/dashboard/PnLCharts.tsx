import React, { useState, useEffect } from 'react';
import { TrendingUp, Calendar, BarChart3, ChevronLeft, ChevronRight, Filter, Eye, DollarSign, Activity } from 'lucide-react';
import { journalService, JournalEntry } from '../../lib/supabase';

interface PnLChartsProps {
  selectedAccountId: string;
  isLoading?: boolean;
}

interface ChartDataPoint {
  date: string;
  dailyPnL: number;
  cumulativePnL: number;
  trades: number;
  balance: number;
}

interface CalendarEntry {
  date: string;
  pnl: number;
  trades: number;
  status: 'profit' | 'loss' | 'breakeven';
}

const PnLCharts: React.FC<PnLChartsProps> = ({ selectedAccountId, isLoading: parentLoading = false }) => {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  const [calendarData, setCalendarData] = useState<Record<string, CalendarEntry>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [chartType, setChartType] = useState<'cumulative' | 'daily'>('cumulative');
  const [selectedTimeframe, setSelectedTimeframe] = useState<'1M' | '3M' | '6M' | '1Y' | 'ALL'>('3M');

  // Load data from database
  useEffect(() => {
    if (selectedAccountId) {
      loadTradingData();
    }
  }, [selectedAccountId]);

  const loadTradingData = async () => {
    if (!selectedAccountId) return;
    
    setIsLoading(true);
    try {
      const result = await journalService.getAccountEntries(selectedAccountId);
      
      if (result.success && result.entries) {
        setEntries(result.entries);
        processChartData(result.entries);
        processCalendarData(result.entries);
      }
    } catch (error) {
      console.error('Error loading trading data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const processChartData = (data: JournalEntry[]) => {
    if (!data || data.length === 0) {
      setChartData([]);
      return;
    }

    // Sort entries by date
    const sortedEntries = [...data].sort((a, b) => 
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    // Group by date and calculate daily P&L
    const dailyData = sortedEntries.reduce((acc, entry) => {
      const date = entry.date;
      if (!acc[date]) {
        acc[date] = {
          date,
          dailyPnL: 0,
          trades: 0,
          balance: entry.current_balance
        };
      }
      acc[date].dailyPnL += entry.pnl_dollar;
      acc[date].trades += 1;
      acc[date].balance = entry.current_balance; // Use the latest balance for that day
      return acc;
    }, {} as Record<string, { date: string; dailyPnL: number; trades: number; balance: number }>);

    // Convert to array and calculate cumulative P&L
    let cumulativePnL = 0;
    const chartPoints: ChartDataPoint[] = Object.values(dailyData)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .map(day => {
        cumulativePnL += day.dailyPnL;
        return {
          date: day.date,
          dailyPnL: day.dailyPnL,
          cumulativePnL,
          trades: day.trades,
          balance: day.balance
        };
      });

    // Apply timeframe filter
    const filteredData = filterByTimeframe(chartPoints, selectedTimeframe);
    setChartData(filteredData);
  };

  const processCalendarData = (data: JournalEntry[]) => {
    const calendarEntries = data.reduce((acc, entry) => {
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

      // Determine status
      if (acc[date].pnl > 0) {
        acc[date].status = 'profit';
      } else if (acc[date].pnl < 0) {
        acc[date].status = 'loss';
      } else {
        acc[date].status = 'breakeven';
      }

      return acc;
    }, {} as Record<string, CalendarEntry>);

    setCalendarData(calendarEntries);
  };

  const filterByTimeframe = (data: ChartDataPoint[], timeframe: string): ChartDataPoint[] => {
    if (timeframe === 'ALL' || data.length === 0) return data;

    const now = new Date();
    const cutoffDate = new Date();

    switch (timeframe) {
      case '1M':
        cutoffDate.setMonth(now.getMonth() - 1);
        break;
      case '3M':
        cutoffDate.setMonth(now.getMonth() - 3);
        break;
      case '6M':
        cutoffDate.setMonth(now.getMonth() - 6);
        break;
      case '1Y':
        cutoffDate.setFullYear(now.getFullYear() - 1);
        break;
    }

    return data.filter(point => new Date(point.date) >= cutoffDate);
  };

  // Navigate months for mini calendar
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

  // Get days in current month for mini calendar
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

  const days = getDaysInMonth();
  const monthNames = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  const currentDate = new Date();
  const isCurrentMonth = currentDate.getMonth() === currentMonth.getMonth() && 
                         currentDate.getFullYear() === currentMonth.getFullYear();

  // Calculate chart statistics
  const totalPnL = chartData.length > 0 ? chartData[chartData.length - 1].cumulativePnL : 0;
  const profitDays = chartData.filter(d => d.dailyPnL > 0).length;
  const lossDays = chartData.filter(d => d.dailyPnL < 0).length;
  const bestDay = chartData.length > 0 ? Math.max(...chartData.map(d => d.dailyPnL)) : 0;
  const worstDay = chartData.length > 0 ? Math.min(...chartData.map(d => d.dailyPnL)) : 0;

  if (isLoading || parentLoading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Chart Loading */}
        <div className="lg:col-span-2 bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6">
          <div className="h-6 bg-slate-700 rounded mb-6 animate-pulse"></div>
          <div className="h-80 bg-slate-800/30 rounded-xl animate-pulse"></div>
        </div>
        
        {/* Calendar Loading */}
        <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6">
          <div className="h-6 bg-slate-700 rounded mb-6 animate-pulse"></div>
          <div className="h-80 bg-slate-800/30 rounded-xl animate-pulse"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Enhanced P&L Performance Chart */}
      <div className="lg:col-span-2 bg-gradient-to-br from-slate-900/80 to-slate-800/60 backdrop-blur-xl border border-slate-600/40 rounded-3xl p-8 hover:border-cyan-400/50 transition-all duration-500 hover:shadow-2xl hover:shadow-cyan-500/20 animate-slide-up">
        {/* Chart Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-2xl flex items-center justify-center shadow-lg">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">P&L Performance</h2>
              <p className="text-slate-400 text-sm">Real-time trading performance analytics</p>
            </div>
          </div>
          
          {/* Chart Controls */}
          <div className="flex items-center gap-3">
            {/* Chart Type Toggle */}
            <div className="flex bg-slate-800/50 rounded-xl p-1 border border-slate-600/30">
              <button
                onClick={() => setChartType('cumulative')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                  chartType === 'cumulative'
                    ? 'bg-gradient-to-r from-cyan-400 to-blue-500 text-white shadow-lg'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Cumulative
              </button>
              <button
                onClick={() => setChartType('daily')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                  chartType === 'daily'
                    ? 'bg-gradient-to-r from-cyan-400 to-blue-500 text-white shadow-lg'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Daily
              </button>
            </div>

            {/* Timeframe Selector */}
            <select
              value={selectedTimeframe}
              onChange={(e) => setSelectedTimeframe(e.target.value as any)}
              className="bg-slate-800/50 border border-slate-600/50 rounded-xl px-3 py-2 text-white text-sm focus:border-cyan-400/50 focus:outline-none"
            >
              <option value="1M">1 Month</option>
              <option value="3M">3 Months</option>
              <option value="6M">6 Months</option>
              <option value="1Y">1 Year</option>
              <option value="ALL">All Time</option>
            </select>
          </div>
        </div>

        {/* Chart Statistics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-slate-800/40 rounded-xl p-4 border border-slate-600/30">
            <div className="flex items-center gap-2 mb-2">
              <DollarSign className="w-4 h-4 text-cyan-400" />
              <span className="text-slate-400 text-xs font-medium">Total P&L</span>
            </div>
            <div className={`text-xl font-bold ${totalPnL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              ${totalPnL >= 0 ? '+' : ''}${totalPnL.toFixed(2)}
            </div>
          </div>
          
          <div className="bg-slate-800/40 rounded-xl p-4 border border-slate-600/30">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-4 h-4 text-green-400" />
              <span className="text-slate-400 text-xs font-medium">Profit Days</span>
            </div>
            <div className="text-xl font-bold text-green-400">{profitDays}</div>
          </div>
          
          <div className="bg-slate-800/40 rounded-xl p-4 border border-slate-600/30">
            <div className="flex items-center gap-2 mb-2">
              <Activity className="w-4 h-4 text-blue-400" />
              <span className="text-slate-400 text-xs font-medium">Best Day</span>
            </div>
            <div className="text-xl font-bold text-green-400">${bestDay.toFixed(2)}</div>
          </div>
          
          <div className="bg-slate-800/40 rounded-xl p-4 border border-slate-600/30">
            <div className="flex items-center gap-2 mb-2">
              <BarChart3 className="w-4 h-4 text-red-400" />
              <span className="text-slate-400 text-xs font-medium">Worst Day</span>
            </div>
            <div className="text-xl font-bold text-red-400">${Math.abs(worstDay).toFixed(2)}</div>
          </div>
        </div>
        
        {/* Enhanced Chart */}
        <div className="h-80 relative bg-slate-800/20 rounded-2xl p-4 border border-slate-700/30">
          {chartData.length > 1 ? (
            <svg className="w-full h-full" viewBox="0 0 800 280">
              <defs>
                <linearGradient id="cumulativeGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.4"/>
                  <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.1"/>
                </linearGradient>
                <linearGradient id="negativeGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#ef4444" stopOpacity="0.4"/>
                  <stop offset="100%" stopColor="#ef4444" stopOpacity="0.1"/>
                </linearGradient>
                <filter id="chartGlow" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
                  <feMerge> 
                    <feMergeNode in="coloredBlur"/>
                    <feMergeNode in="SourceGraphic"/>
                  </feMerge>
                </filter>
              </defs>
              
              {/* Grid lines */}
              {Array.from({ length: 6 }, (_, i) => {
                const y = 40 + (i * 40);
                return (
                  <line key={i} x1="60" y1={y} x2="780" y2={y} stroke="#374151" strokeWidth="0.5" opacity="0.3" />
                );
              })}
              
              {/* Y-axis labels */}
              {(() => {
                const values = chartType === 'cumulative' 
                  ? chartData.map(d => d.cumulativePnL)
                  : chartData.map(d => d.dailyPnL);
                
                if (values.length === 0) return null;
                
                const minValue = Math.min(...values);
                const maxValue = Math.max(...values);
                const range = maxValue - minValue || 1;
                
                return Array.from({ length: 6 }, (_, i) => {
                  const value = minValue + (range * i / 5);
                  const y = 240 - (i * 40);
                  return (
                    <text key={i} x="10" y={y + 5} fill="#6b7280" fontSize="12" textAnchor="start">
                      ${value.toFixed(0)}
                    </text>
                  );
                });
              })()}
              
              {/* Chart Line and Area */}
              {(() => {
                const values = chartType === 'cumulative' 
                  ? chartData.map(d => d.cumulativePnL)
                  : chartData.map(d => d.dailyPnL);
                
                if (values.length === 0) return null;
                
                const minValue = Math.min(...values);
                const maxValue = Math.max(...values);
                const range = maxValue - minValue || 1;
                
                const points = chartData.map((point, index) => {
                  const x = 60 + (index / Math.max(chartData.length - 1, 1)) * 720;
                  const value = chartType === 'cumulative' ? point.cumulativePnL : point.dailyPnL;
                  const y = 240 - ((value - minValue) / range) * 200;
                  return { x, y, value, point };
                });
                
                const zeroY = 240 - ((0 - minValue) / range) * 200;
                
                return (
                  <>
                    {/* Positive area */}
                    <path
                      d={`M 60 ${zeroY} ${points.map(p => `L ${p.x} ${p.y < zeroY ? p.y : zeroY}`).join(' ')} L ${points[points.length - 1]?.x || 60} ${zeroY} Z`}
                      fill="url(#cumulativeGradient)"
                    />
                    
                    {/* Negative area */}
                    <path
                      d={`M 60 ${zeroY} ${points.map(p => `L ${p.x} ${p.y > zeroY ? p.y : zeroY}`).join(' ')} L ${points[points.length - 1]?.x || 60} ${zeroY} Z`}
                      fill="url(#negativeGradient)"
                    />
                    
                    {/* Zero line */}
                    <line 
                      x1="60" 
                      y1={zeroY} 
                      x2="780" 
                      y2={zeroY} 
                      stroke="#64748b" 
                      strokeWidth="1" 
                      opacity="0.6" 
                      strokeDasharray="5,5"
                    />
                    
                    {/* Main line */}
                    <path
                      d={`M ${points.map(p => `${p.x} ${p.y}`).join(' L ')}`}
                      fill="none"
                      stroke="#06b6d4"
                      strokeWidth="3"
                      filter="url(#chartGlow)"
                    />
                    
                    {/* Data points with enhanced tooltips */}
                    {points.map((point, index) => (
                      <circle
                        key={index}
                        cx={point.x}
                        cy={point.y}
                        r="5"
                        fill={point.value >= 0 ? "#10b981" : "#ef4444"}
                        stroke="#ffffff"
                        strokeWidth="2"
                        className="hover:r-7 transition-all duration-300 cursor-pointer"
                        filter="url(#chartGlow)"
                      >
                        <title>
                          {`Tanggal: ${new Date(point.point.date).toLocaleDateString('id-ID')}
${chartType === 'cumulative' ? 'Kumulatif' : 'Daily'} P&L: $${point.value.toFixed(2)}
Trades: ${point.point.trades}
Balance: $${point.point.balance.toFixed(2)}`}
                        </title>
                      </circle>
                    ))}
                  </>
                );
              })()}
            </svg>
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <BarChart3 className="w-20 h-20 text-slate-600 mx-auto mb-6" />
                <h3 className="text-xl font-bold text-white mb-4">Belum Ada Data Trading</h3>
                <p className="text-slate-400 mb-6">Tambahkan entry trading untuk melihat grafik performa</p>
                <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4">
                  <p className="text-blue-400 text-sm">💡 Grafik akan muncul setelah ada minimal 2 entry trading</p>
                </div>
              </div>
            </div>
          )}
        </div>
        
        {/* Chart Labels */}
        {chartData.length > 0 && (
          <div className="flex justify-between text-slate-400 text-sm mt-4 px-4">
            <span>{new Date(chartData[0].date).toLocaleDateString('id-ID')}</span>
            <span className="text-cyan-400 font-medium">
              {chartType === 'cumulative' ? 'Cumulative P&L' : 'Daily P&L'} • {selectedTimeframe}
            </span>
            <span>{new Date(chartData[chartData.length - 1].date).toLocaleDateString('id-ID')}</span>
          </div>
        )}
      </div>

      {/* Enhanced Mini Calendar P&L */}
      <div className="bg-gradient-to-br from-slate-900/80 to-slate-800/60 backdrop-blur-xl border border-slate-600/40 rounded-3xl p-6 hover:border-green-400/50 transition-all duration-500 hover:shadow-2xl hover:shadow-green-500/20 animate-slide-up" style={{ animationDelay: '0.2s' }}>
        {/* Calendar Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-r from-green-400 to-green-500 rounded-xl flex items-center justify-center shadow-lg">
              <Calendar className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Calendar P&L</h2>
              <p className="text-slate-400 text-xs">{monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}</p>
            </div>
          </div>
          
          {/* Month Navigation */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigateMonth('prev')}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-700/50 rounded-lg transition-all duration-300"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            
            <button
              onClick={() => setCurrentMonth(new Date())}
              className="px-3 py-1 bg-slate-700/50 hover:bg-slate-600/50 rounded-lg text-slate-300 hover:text-white text-xs font-medium transition-all duration-300"
            >
              Today
            </button>
            
            <button
              onClick={() => navigateMonth('next')}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-700/50 rounded-lg transition-all duration-300"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Days of Week Header */}
        <div className="grid grid-cols-7 gap-1 mb-3">
          {['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map(day => (
            <div key={day} className="text-center text-slate-400 font-medium py-2 text-xs">
              {day}
            </div>
          ))}
        </div>

        {/* Enhanced Calendar Grid */}
        <div className="grid grid-cols-7 gap-1 mb-6">
          {days.map((day, index) => {
            if (day === null) {
              return <div key={`empty-${index}`} className="aspect-square"></div>;
            }

            const entry = getEntryForDate(day);
            const isToday = isCurrentMonth && currentDate.getDate() === day;

            let bgColor = 'bg-slate-800/40 hover:bg-slate-700/60';
            let textColor = 'text-slate-400';
            let borderColor = 'border-slate-600/40';
            let shadowClass = '';

            if (entry) {
              if (entry.status === 'profit') {
                bgColor = 'bg-green-600 hover:bg-green-500';
                textColor = 'text-white';
                borderColor = 'border-green-400';
                shadowClass = 'shadow-lg shadow-green-500/30';
              } else if (entry.status === 'loss') {
                bgColor = 'bg-red-600 hover:bg-red-500';
                textColor = 'text-white';
                borderColor = 'border-red-400';
                shadowClass = 'shadow-lg shadow-red-500/30';
              } else {
                bgColor = 'bg-yellow-600 hover:bg-yellow-500';
                textColor = 'text-white';
                borderColor = 'border-yellow-400';
                shadowClass = 'shadow-lg shadow-yellow-500/30';
              }
            }

            return (
              <div
                key={`day-${index}-${day}`}
                className={`aspect-square ${bgColor} border-2 ${borderColor} rounded-lg flex flex-col items-center justify-center cursor-pointer transition-all duration-300 hover:scale-105 relative min-h-[45px] ${shadowClass} ${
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
                <span className={`text-xs font-bold ${textColor} ${entry ? 'mb-1' : ''}`}>{day}</span>
                {entry && (
                  <span className={`text-xs ${textColor} font-bold leading-tight`}>
                    {entry.pnl > 0 ? '+' : ''}${Math.abs(entry.pnl) < 100 ? entry.pnl.toFixed(0) : (entry.pnl/100).toFixed(1) + 'k'}
                  </span>
                )}
                {isToday && (
                  <div className="absolute -top-1 -right-1 w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></div>
                )}
              </div>
            );
          })}
        </div>

        {/* Calendar Legend */}
        <div className="flex items-center justify-center gap-4 pt-4 border-t border-slate-700/30">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-green-600 border border-green-400 rounded-sm"></div>
            <span className="text-slate-400 text-xs">Profit</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-red-600 border border-red-400 rounded-sm"></div>
            <span className="text-slate-400 text-xs">Loss</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-yellow-600 border border-yellow-400 rounded-sm"></div>
            <span className="text-slate-400 text-xs">Break-even</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-slate-800 border border-slate-600 rounded-sm"></div>
            <span className="text-slate-400 text-xs">No Data</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PnLCharts;