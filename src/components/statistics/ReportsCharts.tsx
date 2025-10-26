import React, { useState, useEffect } from 'react';
import { FileText, Calendar, Filter, Download, BarChart3 } from 'lucide-react';
import { journalService, JournalEntry } from '../../lib/supabase';
import { chartUtils } from '../../utils/chartUtils';
import DrawdownChart from '../charts/DrawdownChart';

interface ReportsChartsProps {
  selectedAccountId: string;
}

const ReportsCharts: React.FC<ReportsChartsProps> = ({ selectedAccountId }) => {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [filteredEntries, setFilteredEntries] = useState<JournalEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState<number | undefined>(undefined);
  const [selectedMonth, setSelectedMonth] = useState<number | undefined>(undefined);
  const [availableYears, setAvailableYears] = useState<number[]>([]);
  const [availableMonths, setAvailableMonths] = useState<number[]>([]);
  const [reportType, setReportType] = useState<'daily' | 'weekly' | 'monthly'>('daily');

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

  const drawdownData = chartUtils.processDrawdownData(filteredEntries);
  const dailyPnLData = chartUtils.processDailyPnLData(filteredEntries);

  // Generate daily report data
  const generateDailyReport = () => {
    const dailyData = filteredEntries.reduce((acc, entry) => {
      const date = entry.date;
      if (!acc[date]) {
        acc[date] = {
          date,
          trades: 0,
          pnl: 0,
          pips: 0,
          winTrades: 0,
          lossTrades: 0,
          volume: 0
        };
      }
      
      acc[date].trades += 1;
      acc[date].pnl += entry.pnl_dollar;
      acc[date].pips += entry.pnl_pips;
      acc[date].volume += entry.lot_size;
      
      if (entry.pnl_dollar > 0) {
        acc[date].winTrades += 1;
      } else if (entry.pnl_dollar < 0) {
        acc[date].lossTrades += 1;
      }
      
      return acc;
    }, {} as Record<string, any>);

    return Object.values(dailyData).sort((a: any, b: any) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  };

  const dailyReport = generateDailyReport();

  if (!selectedAccountId) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <FileText className="w-16 h-16 text-slate-600 mx-auto mb-4" />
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
          <h2 className="text-3xl font-bold text-white mb-2">Report Harian</h2>
          <p className="text-slate-400">Laporan detail performa trading harian dan analisis drawdown</p>
        </div>
        
        {/* Filters */}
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

          <button
            onClick={() => {
              // Export functionality would go here
              console.log('Exporting report...');
            }}
            className="flex items-center gap-2 bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-white px-4 py-2 rounded-xl font-medium transition-all duration-300"
          >
            <Download className="w-4 h-4" />
            Export
          </button>
        </div>
      </div>

      {/* Drawdown Analysis Chart */}
      <div className="animate-slide-up" style={{ animationDelay: '0.2s' }}>
        <DrawdownChart 
          data={drawdownData}
          title="Analisis Drawdown & Balance"
          isLoading={isLoading}
        />
      </div>

      {/* Daily Report Table */}
      <div className="bg-gradient-to-br from-slate-900/80 to-slate-800/60 backdrop-blur-sm border border-slate-600/40 rounded-2xl overflow-hidden animate-slide-up" style={{ animationDelay: '0.4s' }}>
        <div className="p-6 border-b border-slate-700/50">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <Calendar className="w-6 h-6 text-cyan-400" />
              Laporan Trading Harian
            </h3>
            <div className="flex items-center gap-2">
              <span className="text-slate-400 text-sm">Total: {dailyReport.length} hari</span>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="p-12 text-center">
            <div className="w-8 h-8 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-slate-400">Loading report data...</p>
          </div>
        ) : dailyReport.length === 0 ? (
          <div className="p-12 text-center">
            <FileText className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400 text-lg mb-2">Tidak ada data untuk periode yang dipilih</p>
            <p className="text-slate-500">Pilih periode lain atau tambahkan data trading</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-800/50">
                <tr>
                  <th className="text-left p-4 text-slate-300 font-medium">Tanggal</th>
                  <th className="text-left p-4 text-slate-300 font-medium">Trades</th>
                  <th className="text-left p-4 text-slate-300 font-medium">P&L ($)</th>
                  <th className="text-left p-4 text-slate-300 font-medium">Pips</th>
                  <th className="text-left p-4 text-slate-300 font-medium">Volume</th>
                  <th className="text-left p-4 text-slate-300 font-medium">Win/Loss</th>
                  <th className="text-left p-4 text-slate-300 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {dailyReport.slice(0, 20).map((day: any, index) => (
                  <tr key={day.date} className="border-t border-slate-700/30 hover:bg-slate-800/30 transition-colors duration-300">
                    <td className="p-4 text-slate-300">
                      {new Date(day.date).toLocaleDateString('id-ID', { 
                        weekday: 'short',
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </td>
                    <td className="p-4 text-white font-medium">{day.trades}</td>
                    <td className="p-4">
                      <span className={`font-bold ${day.pnl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                        ${day.pnl >= 0 ? '+' : ''}${day.pnl.toFixed(2)}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={`font-medium ${day.pips >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                        {day.pips > 0 ? '+' : ''}{day.pips.toFixed(1)}
                      </span>
                    </td>
                    <td className="p-4 text-slate-300">{day.volume.toFixed(2)}</td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <span className="text-green-400 text-sm">{day.winTrades}W</span>
                        <span className="text-slate-500">/</span>
                        <span className="text-red-400 text-sm">{day.lossTrades}L</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        day.pnl > 0 
                          ? 'bg-green-500/20 text-green-400' 
                          : day.pnl < 0
                          ? 'bg-red-500/20 text-red-400'
                          : 'bg-yellow-500/20 text-yellow-400'
                      }`}>
                        {day.pnl > 0 ? 'Profit' : day.pnl < 0 ? 'Loss' : 'Breakeven'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Report Summary */}
      {dailyReport.length > 0 && (
        <div className="bg-gradient-to-br from-slate-900/80 to-slate-800/60 backdrop-blur-sm border border-slate-600/40 rounded-2xl p-6 animate-slide-up" style={{ animationDelay: '0.6s' }}>
          <h3 className="text-xl font-bold text-white mb-6">Ringkasan Report</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-cyan-400 mb-2">{dailyReport.length}</div>
              <div className="text-slate-400 text-sm">Total Hari Trading</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-400 mb-2">
                {dailyReport.filter((day: any) => day.pnl > 0).length}
              </div>
              <div className="text-slate-400 text-sm">Hari Profit</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-red-400 mb-2">
                {dailyReport.filter((day: any) => day.pnl < 0).length}
              </div>
              <div className="text-slate-400 text-sm">Hari Loss</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-white mb-2">
                {dailyReport.length > 0 ? 
                  ((dailyReport.filter((day: any) => day.pnl > 0).length / dailyReport.length) * 100).toFixed(1) 
                  : 0}%
              </div>
              <div className="text-slate-400 text-sm">Win Rate Harian</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportsCharts;