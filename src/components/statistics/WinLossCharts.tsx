import React, { useState, useEffect } from 'react';
import { PieChart, Target, Filter } from 'lucide-react';
import { journalService, JournalEntry } from '../../lib/supabase';
import { chartUtils } from '../../utils/chartUtils';
import DonutChartWinLoss from '../charts/DonutChartWinLoss';
import BarChartRiskReward from '../charts/BarChartRiskReward';

interface WinLossChartsProps {
  selectedAccountId: string;
}

const WinLossCharts: React.FC<WinLossChartsProps> = ({ selectedAccountId }) => {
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

  const winLossData = chartUtils.processWinLossData(filteredEntries);
  const riskRewardData = chartUtils.processRiskRewardData(filteredEntries);

  if (!selectedAccountId) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <PieChart className="w-16 h-16 text-slate-600 mx-auto mb-4" />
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
          <h2 className="text-3xl font-bold text-white mb-2">Win vs Loss Analysis</h2>
          <p className="text-slate-400">Analisis mendalam perbandingan winning dan losing trades</p>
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

      {/* Summary Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-green-500/10 to-green-600/5 backdrop-blur-sm border border-green-500/20 rounded-2xl p-6 animate-slide-up">
          <div className="text-center">
            <div className="text-3xl font-bold text-green-400 mb-2">{winLossData.wins}</div>
            <div className="text-slate-400 text-sm">Winning Trades</div>
            <div className="text-green-300 text-xs mt-1">{winLossData.totalTrades > 0 ? ((winLossData.wins / winLossData.totalTrades) * 100).toFixed(1) : 0}%</div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-red-500/10 to-red-600/5 backdrop-blur-sm border border-red-500/20 rounded-2xl p-6 animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <div className="text-center">
            <div className="text-3xl font-bold text-red-400 mb-2">{winLossData.losses}</div>
            <div className="text-slate-400 text-sm">Losing Trades</div>
            <div className="text-red-300 text-xs mt-1">{winLossData.totalTrades > 0 ? ((winLossData.losses / winLossData.totalTrades) * 100).toFixed(1) : 0}%</div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 backdrop-blur-sm border border-blue-500/20 rounded-2xl p-6 animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-400 mb-2">{winLossData.winRate.toFixed(1)}%</div>
            <div className="text-slate-400 text-sm">Win Rate</div>
            <div className="text-blue-300 text-xs mt-1">Overall performance</div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-500/10 to-purple-600/5 backdrop-blur-sm border border-purple-500/20 rounded-2xl p-6 animate-slide-up" style={{ animationDelay: '0.3s' }}>
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-400 mb-2">{riskRewardData.profitFactor.toFixed(2)}</div>
            <div className="text-slate-400 text-sm">Profit Factor</div>
            <div className="text-purple-300 text-xs mt-1">Risk efficiency</div>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Win/Loss Donut Chart */}
        <div className="animate-slide-up" style={{ animationDelay: '0.4s' }}>
          <DonutChartWinLoss 
            data={winLossData}
            title="Analisis Win vs Loss"
            isLoading={isLoading}
          />
        </div>

        {/* Risk/Reward Bar Chart */}
        <div className="animate-slide-up" style={{ animationDelay: '0.6s' }}>
          <BarChartRiskReward 
            data={riskRewardData}
            title="Analisis Risk vs Reward"
            isLoading={isLoading}
          />
        </div>
      </div>

      {/* Additional Analysis */}
      <div className="bg-gradient-to-br from-slate-900/80 to-slate-800/60 backdrop-blur-sm border border-slate-600/40 rounded-2xl p-6 animate-slide-up" style={{ animationDelay: '0.8s' }}>
        <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
          <Target className="w-6 h-6 text-cyan-400" />
          Detailed Win vs Loss Metrics
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <div className="flex justify-between items-center py-3 border-b border-slate-700/30">
              <span className="text-slate-400">Average Winning Trade</span>
              <span className="text-green-400 font-bold">${riskRewardData.avgWin.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center py-3 border-b border-slate-700/30">
              <span className="text-slate-400">Average Losing Trade</span>
              <span className="text-red-400 font-bold">-${riskRewardData.avgLoss.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center py-3 border-b border-slate-700/30">
              <span className="text-slate-400">Risk/Reward Ratio</span>
              <span className="text-cyan-400 font-bold">1:{riskRewardData.riskRewardRatio.toFixed(2)}</span>
            </div>
          </div>
          <div className="space-y-4">
            <div className="flex justify-between items-center py-3 border-b border-slate-700/30">
              <span className="text-slate-400">Profit Factor</span>
              <span className="text-purple-400 font-bold">{riskRewardData.profitFactor.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center py-3 border-b border-slate-700/30">
              <span className="text-slate-400">Trade Expectancy</span>
              <span className={`font-bold ${riskRewardData.expectancy >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                ${riskRewardData.expectancy.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between items-center py-3 border-b border-slate-700/30">
              <span className="text-slate-400">Total Trades Analyzed</span>
              <span className="text-white font-bold">{winLossData.totalTrades}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WinLossCharts;