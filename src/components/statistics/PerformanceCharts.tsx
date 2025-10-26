import React, { useState, useEffect } from 'react';
import { TrendingUp, Calendar, BarChart3, Filter } from 'lucide-react';
import { journalService, JournalEntry } from '../../lib/supabase';
import { chartUtils } from '../../utils/chartUtils';
import LineChartPnL from '../charts/LineChartPnL';
import CalendarHeatmap from '../charts/CalendarHeatmap';

interface PerformanceChartsProps {
  selectedAccountId: string;
}

const PerformanceCharts: React.FC<PerformanceChartsProps> = ({ selectedAccountId }) => {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [filteredEntries, setFilteredEntries] = useState<JournalEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState<number | undefined>(undefined);
  const [selectedMonth, setSelectedMonth] = useState<number | undefined>(undefined);
  const [availableYears, setAvailableYears] = useState<number[]>([]);
  const [availableMonths, setAvailableMonths] = useState<number[]>([]);

  useEffect(() => {
    if (selectedAccountId) {
      loadTradingData();
    }
  }, [selectedAccountId]);

  useEffect(() => {
    if (entries.length > 0) {
      const filtered = chartUtils.filterEntriesByDate(entries, selectedYear, selectedMonth);
      setFilteredEntries(filtered);
      
      if (selectedYear) {
        const months = chartUtils.getAvailableMonths(entries, selectedYear);
        setAvailableMonths(months);
        
        if (selectedMonth && !months.includes(selectedMonth)) {
          setSelectedMonth(undefined);
        }
      } else {
        setAvailableMonths(chartUtils.getAvailableMonths(entries));
      }
    }
  }, [entries, selectedYear, selectedMonth]);

  const loadTradingData = async () => {
    if (!selectedAccountId) return;
    
    setIsLoading(true);
    try {
      const result = await journalService.getAccountEntries(selectedAccountId);
      
      if (result.success && result.entries) {
        setEntries(result.entries);
        setFilteredEntries(result.entries);
        
        const years = chartUtils.getAvailableYears(result.entries);
        const months = chartUtils.getAvailableMonths(result.entries);
        setAvailableYears(years);
        setAvailableMonths(months);
      }
    } catch (error) {
      console.error('Error loading trading data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const dailyPnLData = chartUtils.processDailyPnLData(filteredEntries);
  const cumulativePnLData = chartUtils.processCumulativePnLData(filteredEntries);
  const calendarData = chartUtils.processCalendarData(filteredEntries);

  if (!selectedAccountId) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <BarChart3 className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400 text-lg mb-2">Pilih akun trading terlebih dahulu</p>
          <p className="text-slate-500">Gunakan dropdown di sidebar untuk memilih akun</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header with Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">Grafik Performance</h2>
          <p className="text-slate-400">Analisis performa trading dengan visualisasi grafik</p>
        </div>
        
        {/* Date Filters */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-slate-800/50 rounded-xl px-3 py-2">
            <Filter className="w-4 h-4 text-cyan-400" />
            <span className="text-slate-300 text-sm">Filter:</span>
          </div>
          
          <select
            value={selectedYear || ''}
            onChange={(e) => setSelectedYear(e.target.value ? parseInt(e.target.value) : undefined)}
            className="bg-slate-800/50 border border-slate-600/50 rounded-xl px-4 py-2 text-white focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
          >
            <option value="">Semua Tahun</option>
            {availableYears.map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
          
          <select
            value={selectedMonth || ''}
            onChange={(e) => setSelectedMonth(e.target.value ? parseInt(e.target.value) : undefined)}
            className="bg-slate-800/50 border border-slate-600/50 rounded-xl px-4 py-2 text-white focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
          >
            <option value="">Semua Bulan</option>
            {availableMonths.map(month => (
              <option key={month} value={month}>
                {chartUtils.getMonthName(month)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Daily P&L Chart */}
        <div className="animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <LineChartPnL 
            data={dailyPnLData}
            title="P&L Harian"
            isLoading={isLoading}
            showCumulative={false}
          />
        </div>

        {/* Cumulative P&L Chart */}
        <div className="animate-slide-up" style={{ animationDelay: '0.4s' }}>
          <LineChartPnL 
            data={cumulativePnLData}
            title="P&L Kumulatif"
            isLoading={isLoading}
            showCumulative={true}
          />
        </div>
      </div>

      {/* Calendar Heatmap - Full Width */}
      <div className="animate-slide-up" style={{ animationDelay: '0.6s' }}>
        <CalendarHeatmap 
          data={calendarData}
          title="Kalender P&L Heatmap"
          isLoading={isLoading}
        />
      </div>

      {/* No Data State */}
      {!isLoading && filteredEntries.length === 0 && (
        <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-12 text-center animate-slide-up">
          <BarChart3 className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">Tidak ada data untuk filter yang dipilih</h3>
          <p className="text-slate-400 mb-4">
            {selectedYear && selectedMonth 
              ? `Tidak ada trading di ${chartUtils.getMonthName(selectedMonth)} ${selectedYear}`
              : selectedYear 
              ? `Tidak ada trading di tahun ${selectedYear}`
              : 'Tidak ada data trading tersedia'
            }
          </p>
          <button
            onClick={() => {
              setSelectedYear(undefined);
              setSelectedMonth(undefined);
            }}
            className="bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300"
          >
            Reset Filter
          </button>
        </div>
      )}
    </div>
  );
};

export default PerformanceCharts;