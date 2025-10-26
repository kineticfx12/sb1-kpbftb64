import React, { useState, useEffect } from 'react';
import { Brain, BarChart3, Heart, Filter, TrendingUp, TrendingDown, ExternalLink, Eye } from 'lucide-react';
import { journalService, JournalEntry } from '../lib/supabase';
import { reasonUtils, ReasonData, EmotionData, FilterOptions } from '../utils/reasonUtils';
import ReasonFilter from './reason/ReasonFilter';
import ReasonPieChart from './reason/ReasonPieChart';
import ReasonPnLBarChart from './reason/ReasonPnLBarChart';
import EmotionPieChart from './reason/EmotionPieChart';
import ReasonDetailModal from './reason/ReasonDetailModal';

interface ReasonAnalysisProps {
  selectedAccountId: string;
}

const ReasonAnalysis: React.FC<ReasonAnalysisProps> = ({ selectedAccountId }) => {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [filteredEntries, setFilteredEntries] = useState<JournalEntry[]>([]);
  const [reasonData, setReasonData] = useState<ReasonData[]>([]);
  const [emotionData, setEmotionData] = useState<EmotionData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filters, setFilters] = useState<FilterOptions>({});
  const [selectedDetail, setSelectedDetail] = useState<{
    isOpen: boolean;
    type: 'reason' | 'emotion';
    reasonData?: ReasonData;
    emotionData?: EmotionData;
  }>({
    isOpen: false,
    type: 'reason'
  });

  // Load data from database
  useEffect(() => {
    if (selectedAccountId) {
      loadTradingData();
    }
  }, [selectedAccountId]);

  // Apply filters when entries or filters change
  useEffect(() => {
    if (entries.length > 0) {
      const filtered = reasonUtils.filterEntries(entries, filters);
      setFilteredEntries(filtered);
      
      // Process reason and emotion data
      const processedReasonData = reasonUtils.processReasonData(filtered);
      const processedEmotionData = reasonUtils.processEmotionData(filtered);
      
      setReasonData(processedReasonData);
      setEmotionData(processedEmotionData);
    }
  }, [entries, filters]);

  const loadTradingData = async () => {
    if (!selectedAccountId) return;
    
    setIsLoading(true);
    try {
      const result = await journalService.getAccountEntries(selectedAccountId);
      
      if (result.success && result.entries) {
        // Filter out entries without reason
        const entriesWithReason = result.entries.filter(entry => 
          entry.reason && entry.reason.trim().length > 0
        );
        setEntries(entriesWithReason);
        setFilteredEntries(entriesWithReason);
        
        // Process initial data
        const processedReasonData = reasonUtils.processReasonData(entriesWithReason);
        const processedEmotionData = reasonUtils.processEmotionData(entriesWithReason);
        
        setReasonData(processedReasonData);
        setEmotionData(processedEmotionData);
      }
    } catch (error) {
      console.error('Error loading trading data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReasonClick = (reason: ReasonData) => {
    setSelectedDetail({
      isOpen: true,
      type: 'reason',
      reasonData: reason
    });
  };

  const handleEmotionClick = (emotion: EmotionData) => {
    setSelectedDetail({
      isOpen: true,
      type: 'emotion',
      emotionData: emotion
    });
  };

  const closeDetailModal = () => {
    setSelectedDetail({
      isOpen: false,
      type: 'reason'
    });
  };


  // Calculate summary statistics
  const stats = reasonUtils.calculateReasonStats(reasonData);
  const totalFilteredTrades = filteredEntries.length;
  const totalPnL = filteredEntries.reduce((sum, entry) => sum + entry.pnl_dollar, 0);
  const avgPnLPerReason = reasonData.length > 0 ? totalPnL / reasonData.length : 0;

  if (!selectedAccountId) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <Brain className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400 text-lg mb-2">Pilih akun trading terlebih dahulu</p>
          <p className="text-slate-500">Gunakan dropdown di sidebar untuk memilih akun</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 p-4 md:p-6 animate-fade-in">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold text-white mb-2">Reason Analysis</h1>
        <p className="text-slate-400 text-lg">Analisis mendalam alasan dan emosi trading Anda</p>
      </div>

      {/* Summary Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-cyan-500/10 to-cyan-600/5 backdrop-blur-sm border border-cyan-500/20 rounded-2xl p-6 animate-slide-up">
          <div className="text-center">
            <div className="text-3xl font-bold text-cyan-400 mb-2">{stats.totalReasons}</div>
            <div className="text-slate-400 text-sm">Unique Reasons</div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-500/10 to-green-600/5 backdrop-blur-sm border border-green-500/20 rounded-2xl p-6 animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-400 mb-2">{totalFilteredTrades}</div>
            <div className="text-slate-400 text-sm">Analyzed Trades</div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-500/10 to-purple-600/5 backdrop-blur-sm border border-purple-500/20 rounded-2xl p-6 animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <div className="text-center">
            <div className={`text-3xl font-bold mb-2 ${totalPnL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {reasonUtils.formatCurrency(totalPnL)}
            </div>
            <div className="text-slate-400 text-sm">Total P&L</div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 backdrop-blur-sm border border-blue-500/20 rounded-2xl p-6 animate-slide-up" style={{ animationDelay: '0.3s' }}>
          <div className="text-center">
            <div className={`text-3xl font-bold mb-2 ${avgPnLPerReason >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {reasonUtils.formatCurrency(avgPnLPerReason)}
            </div>
            <div className="text-slate-400 text-sm">Avg P&L/Reason</div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <ReasonFilter
        entries={entries}
        filters={filters}
        onFiltersChange={setFilters}
      />

      {/* Charts Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* Reason Distribution Pie Chart */}
        <div className="animate-slide-up" style={{ animationDelay: '0.4s' }}>
          <ReasonPieChart
            data={reasonData}
            title="Distribusi Reason Trading"
            onReasonClick={handleReasonClick}
            isLoading={isLoading}
          />
        </div>

        {/* Emotion Analysis Pie Chart */}
        <div className="animate-slide-up" style={{ animationDelay: '0.5s' }}>
          <EmotionPieChart
            data={emotionData}
            title="Analisis Emosi Trading"
            onEmotionClick={handleEmotionClick}
            isLoading={isLoading}
          />
        </div>
      </div>

      {/* Detailed Trades Table with Chart Links - Full Width */}
      <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl overflow-hidden animate-slide-up" style={{ animationDelay: '0.6s' }}>
        <div className="p-6 border-b border-slate-700/50">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-cyan-400" />
            Detailed Trades with Chart Links
          </h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-800/50">
              <tr>
                <th className="text-left p-4 text-slate-300 font-medium">Date</th>
                <th className="text-left p-4 text-slate-300 font-medium">Symbol</th>
                <th className="text-left p-4 text-slate-300 font-medium">Position</th>
                <th className="text-left p-4 text-slate-300 font-medium">Status</th>
                <th className="text-left p-4 text-slate-300 font-medium">P&L</th>
                <th className="text-left p-4 text-slate-300 font-medium">Reason</th>
                <th className="text-left p-4 text-slate-300 font-medium">Chart Link</th>
              </tr>
            </thead>
            <tbody>
              {filteredEntries.slice(0, 20).map((entry, index) => (
                <tr key={entry.id} className="border-t border-slate-700/30 hover:bg-slate-800/30 transition-colors duration-300">
                  <td className="p-4 text-slate-300">
                    {new Date(entry.date).toLocaleDateString('id-ID')}
                  </td>
                  <td className="p-4">
                    <span className="text-white font-bold">{entry.pair_currency}</span>
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      entry.entry === 'Buy' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                    }`}>
                      {entry.entry}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      entry.status === 'TP' || entry.status === 'CP' ? 'bg-green-500/20 text-green-400' :
                      entry.status === 'SL' || entry.status === 'CL' ? 'bg-red-500/20 text-red-400' :
                      'bg-yellow-500/20 text-yellow-400'
                    }`}>
                      {entry.status}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`font-bold ${entry.pnl_dollar >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      ${entry.pnl_dollar >= 0 ? '+' : ''}${entry.pnl_dollar.toFixed(2)}
                    </span>
                  </td>
                  <td className="p-4 max-w-xs">
                    <p className="text-slate-300 text-sm truncate" title={entry.reason}>
                      {entry.reason.length > 50 ? `${entry.reason.substring(0, 50)}...` : entry.reason}
                    </p>
                  </td>
                  <td className="p-4">
                    {entry.link ? (
                      <div className="flex items-center gap-2">
                        <a
                          href={entry.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 bg-purple-500/20 hover:bg-purple-500/30 text-purple-400 hover:text-purple-300 px-2 py-1 rounded-lg text-xs font-medium transition-all duration-300"
                          title="View Chart"
                        >
                          <Eye className="w-3 h-3" />
                          View
                        </a>
                      </div>
                    ) : (
                      <span className="text-slate-500 text-sm italic">No Chart Provided</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {filteredEntries.length > 20 && (
          <div className="p-4 border-t border-slate-700/30 text-center">
            <p className="text-slate-400 text-sm">
              Showing 20 of {filteredEntries.length} trades
            </p>
          </div>
        )}
      </div>

      {/* Reason Performance Bar Chart - Full Width */}
      <div className="animate-slide-up" style={{ animationDelay: '0.7s' }}>
        <ReasonPnLBarChart
          data={reasonData}
          title="Performance P&L per Reason"
          onReasonClick={handleReasonClick}
          isLoading={isLoading}
        />
      </div>

      {/* Best & Worst Performing Reasons */}
      {reasonData.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-slide-up" style={{ animationDelay: '0.8s' }}>
          {/* Best Performing */}
          <div className="bg-gradient-to-br from-green-500/10 to-green-600/5 backdrop-blur-sm border border-green-500/20 rounded-2xl p-6">
            <h3 className="text-green-400 font-medium mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Best Performing Reason
            </h3>
            {(() => {
              const bestReason = reasonData.reduce((best, current) => 
                current.avgPnL > best.avgPnL ? current : best
              );
              return (
                <div className="space-y-3">
                  <p className="text-white font-medium">{bestReason.reason}</p>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-slate-400">Avg P&L:</span>
                      <span className="text-green-400 font-bold ml-2">{reasonUtils.formatCurrency(bestReason.avgPnL)}</span>
                    </div>
                    <div>
                      <span className="text-slate-400">Win Rate:</span>
                      <span className="text-green-400 font-bold ml-2">{bestReason.winRate.toFixed(1)}%</span>
                    </div>
                    <div>
                      <span className="text-slate-400">Trades:</span>
                      <span className="text-white font-bold ml-2">{bestReason.count}</span>
                    </div>
                    <div>
                      <span className="text-slate-400">Usage:</span>
                      <span className="text-cyan-400 font-bold ml-2">{bestReason.percentage.toFixed(1)}%</span>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Worst Performing */}
          <div className="bg-gradient-to-br from-red-500/10 to-red-600/5 backdrop-blur-sm border border-red-500/20 rounded-2xl p-6">
            <h3 className="text-red-400 font-medium mb-4 flex items-center gap-2">
              <TrendingDown className="w-5 h-5" />
              Worst Performing Reason
            </h3>
            {(() => {
              const worstReason = reasonData.reduce((worst, current) => 
                current.avgPnL < worst.avgPnL ? current : worst
              );
              return (
                <div className="space-y-3">
                  <p className="text-white font-medium">{worstReason.reason}</p>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-slate-400">Avg P&L:</span>
                      <span className="text-red-400 font-bold ml-2">{reasonUtils.formatCurrency(worstReason.avgPnL)}</span>
                    </div>
                    <div>
                      <span className="text-slate-400">Win Rate:</span>
                      <span className="text-red-400 font-bold ml-2">{worstReason.winRate.toFixed(1)}%</span>
                    </div>
                    <div>
                      <span className="text-slate-400">Trades:</span>
                      <span className="text-white font-bold ml-2">{worstReason.count}</span>
                    </div>
                    <div>
                      <span className="text-slate-400">Usage:</span>
                      <span className="text-cyan-400 font-bold ml-2">{worstReason.percentage.toFixed(1)}%</span>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* No Data State */}
      {!isLoading && entries.length === 0 && (
        <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-12 text-center animate-slide-up">
          <Brain className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">Belum ada data reason</h3>
          <p className="text-slate-400 mb-6">
            Tambahkan deskripsi reason yang detail pada entry trading Anda untuk melihat analisis
          </p>
          <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4 max-w-md mx-auto">
            <p className="text-blue-400 text-sm font-medium mb-2">💡 Tips Pengisian Reason:</p>
            <ul className="text-slate-300 text-xs space-y-1 text-left">
              <li>• Jelaskan setup entry (support/resistance, breakout)</li>
              <li>• Sertakan emosi saat trading (yakin, takut, greedy)</li>
              <li>• Analisis teknikal yang digunakan (MA, RSI, dll)</li>
              <li>• Kondisi market dan faktor fundamental</li>
            </ul>
          </div>
        </div>
      )}

      {/* Filtered Data Empty State */}
      {!isLoading && entries.length > 0 && filteredEntries.length === 0 && (
        <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-12 text-center animate-slide-up">
          <Filter className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">Tidak ada data untuk filter yang dipilih</h3>
          <p className="text-slate-400 mb-6">Coba ubah filter atau pilih periode yang berbeda</p>
          <button
            onClick={() => setFilters({})}
            className="bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300"
          >
            Reset Filter
          </button>
        </div>
      )}

      {/* Detail Modal */}
      <ReasonDetailModal
        isOpen={selectedDetail.isOpen}
        onClose={closeDetailModal}
        reasonData={selectedDetail.reasonData}
        emotionData={selectedDetail.emotionData}
        type={selectedDetail.type}
      />

      {/* Footer Info */}
      <div className="text-center text-slate-500 text-sm animate-fade-in">
        <p>
          Data dianalisis dari {entries.length} entry trading dengan reason • 
          Showing {filteredEntries.length} filtered trades
        </p>
      </div>
    </div>
  );
};

export default ReasonAnalysis;