import React from 'react';
import { Filter, Calendar, BarChart3, Target } from 'lucide-react';
import { FilterOptions, reasonUtils } from '../../utils/reasonUtils';
import { JournalEntry } from '../../lib/supabase';

interface ReasonFilterProps {
  entries: JournalEntry[];
  filters: FilterOptions;
  onFiltersChange: (filters: FilterOptions) => void;
}

const ReasonFilter: React.FC<ReasonFilterProps> = ({
  entries,
  filters,
  onFiltersChange
}) => {
  const availableYears = reasonUtils.getAvailableYears(entries);
  const availableMonths = reasonUtils.getAvailableMonths(entries, filters.year);
  const availableSymbols = reasonUtils.getAvailableSymbols(entries);
  const availableStrategies = reasonUtils.getAvailableStrategies(entries);

  const handleFilterChange = (key: keyof FilterOptions, value: any) => {
    const newFilters = { ...filters, [key]: value || undefined };
    
    // Reset month if year changes
    if (key === 'year') {
      newFilters.month = undefined;
    }
    
    onFiltersChange(newFilters);
  };

  const resetFilters = () => {
    onFiltersChange({});
  };

  return (
    <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6 animate-slide-up">
      <div className="flex items-center gap-3 mb-6">
        <Filter className="w-5 h-5 text-cyan-400" />
        <h3 className="text-lg font-bold text-white">Filter Analysis</h3>
        <button
          onClick={resetFilters}
          className="ml-auto text-slate-400 hover:text-cyan-400 text-sm font-medium transition-colors duration-300"
        >
          Reset All
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Year Filter */}
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">
            <Calendar className="w-4 h-4 inline mr-1" />
            Tahun
          </label>
          <select
            value={filters.year || ''}
            onChange={(e) => handleFilterChange('year', e.target.value ? parseInt(e.target.value) : undefined)}
            className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl px-3 py-2 text-white focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-all duration-300"
          >
            <option value="">Semua Tahun</option>
            {availableYears.map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
        </div>

        {/* Month Filter */}
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">
            <Calendar className="w-4 h-4 inline mr-1" />
            Bulan
          </label>
          <select
            value={filters.month || ''}
            onChange={(e) => handleFilterChange('month', e.target.value ? parseInt(e.target.value) : undefined)}
            className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl px-3 py-2 text-white focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-all duration-300"
          >
            <option value="">Semua Bulan</option>
            {availableMonths.map(month => (
              <option key={month} value={month}>
                {reasonUtils.getMonthName(month)}
              </option>
            ))}
          </select>
        </div>

        {/* Symbol Filter */}
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">
            <BarChart3 className="w-4 h-4 inline mr-1" />
            Symbol
          </label>
          <select
            value={filters.symbol || ''}
            onChange={(e) => handleFilterChange('symbol', e.target.value)}
            className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl px-3 py-2 text-white focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-all duration-300"
          >
            <option value="">Semua Symbol</option>
            {availableSymbols.map(symbol => (
              <option key={symbol} value={symbol}>{symbol}</option>
            ))}
          </select>
        </div>

        {/* Strategy Filter */}
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">
            <Target className="w-4 h-4 inline mr-1" />
            Strategy
          </label>
          <select
            value={filters.strategy || ''}
            onChange={(e) => handleFilterChange('strategy', e.target.value)}
            className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl px-3 py-2 text-white focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-all duration-300"
          >
            <option value="">Semua Strategy</option>
            {availableStrategies.map(strategy => (
              <option key={strategy} value={strategy}>{strategy}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Active Filters Display */}
      {(filters.year || filters.month || filters.symbol || filters.strategy) && (
        <div className="mt-4 pt-4 border-t border-slate-700/30">
          <div className="flex flex-wrap gap-2">
            <span className="text-slate-400 text-sm">Active filters:</span>
            {filters.year && (
              <span className="px-3 py-1 bg-cyan-500/20 text-cyan-400 rounded-full text-xs font-medium">
                {filters.year}
              </span>
            )}
            {filters.month && (
              <span className="px-3 py-1 bg-cyan-500/20 text-cyan-400 rounded-full text-xs font-medium">
                {reasonUtils.getMonthName(filters.month)}
              </span>
            )}
            {filters.symbol && (
              <span className="px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full text-xs font-medium">
                {filters.symbol}
              </span>
            )}
            {filters.strategy && (
              <span className="px-3 py-1 bg-purple-500/20 text-purple-400 rounded-full text-xs font-medium">
                {filters.strategy}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ReasonFilter;