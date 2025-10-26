import React from 'react';
import { X, ExternalLink, Calendar, BarChart3, TrendingUp, TrendingDown } from 'lucide-react';
import { JournalEntry } from '../../lib/supabase';

interface ChartViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  entry: JournalEntry | null;
}

const ChartViewerModal: React.FC<ChartViewerModalProps> = ({ 
  isOpen, 
  onClose, 
  entry 
}) => {
  if (!isOpen || !entry) return null;

  // Extract TradingView chart ID from URL if possible
  const getEmbedUrl = (url: string) => {
    try {
      // Handle TradingView URLs
      if (url.includes('tradingview.com')) {
        // Convert regular TradingView URL to embed format
        if (url.includes('/chart/')) {
          const chartId = url.split('/chart/')[1]?.split('/')[0];
          if (chartId) {
            return `https://www.tradingview.com/embed/${chartId}/`;
          }
        }
        // If already embed URL, use as is
        if (url.includes('/embed/')) {
          return url;
        }
      }
      
      // For other URLs, return as iframe src
      return url;
    } catch (error) {
      return url;
    }
  };

  const embedUrl = entry.link ? getEmbedUrl(entry.link) : null;
  const canEmbed = entry.link && (
    entry.link.includes('tradingview.com') || 
    entry.link.includes('investing.com') ||
    entry.link.includes('myfxbook.com')
  );

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-2 sm:p-4">
      <div className="bg-slate-900/95 backdrop-blur-sm border border-slate-700/50 rounded-2xl w-full max-w-6xl max-h-[95vh] overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="bg-slate-800/50 px-4 sm:px-6 py-4 border-b border-slate-700/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <BarChart3 className="w-6 h-6 text-cyan-400" />
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-white">Chart Viewer</h2>
                <p className="text-slate-400 text-sm">
                  {entry.pair_currency} • {entry.entry} • {new Date(entry.date).toLocaleDateString('id-ID')}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-700/50 rounded-lg transition-all duration-300"
            >
              <X className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
          </div>
        </div>

        {/* Trade Info Bar */}
        <div className="bg-slate-800/30 px-4 sm:px-6 py-3 border-b border-slate-700/30">
          <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-sm">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-slate-400" />
              <span className="text-slate-300">{new Date(entry.date).toLocaleDateString('id-ID')}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-slate-400">Symbol:</span>
              <span className="text-white font-bold">{entry.pair_currency}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-slate-400">Position:</span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                entry.entry === 'Buy' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
              }`}>
                {entry.entry}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-slate-400">P&L:</span>
              <span className={`font-bold flex items-center gap-1 ${
                entry.pnl_dollar >= 0 ? 'text-green-400' : 'text-red-400'
              }`}>
                {entry.pnl_dollar >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                ${entry.pnl_dollar >= 0 ? '+' : ''}${entry.pnl_dollar.toFixed(2)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-slate-400">Status:</span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                entry.status === 'TP' || entry.status === 'CP' ? 'bg-green-500/20 text-green-400' :
                entry.status === 'SL' || entry.status === 'CL' ? 'bg-red-500/20 text-red-400' :
                'bg-yellow-500/20 text-yellow-400'
              }`}>
                {entry.status}
              </span>
            </div>
          </div>
        </div>

        {/* Chart Content */}
        <div className="p-4 sm:p-6">
          {entry.link ? (
            <div className="space-y-4">
              {/* Chart Embed or Link */}
              {canEmbed && embedUrl ? (
                <div className="bg-white rounded-xl overflow-hidden shadow-lg border border-slate-300">
                  <iframe
                    src={embedUrl}
                    className="w-full h-[400px] sm:h-[500px] md:h-[600px]"
                    frameBorder="0"
                    allowFullScreen
                    title={`Chart for ${entry.pair_currency}`}
                  />
                </div>
              ) : (
                <div className="bg-slate-800/50 rounded-xl p-8 text-center border border-slate-600/30">
                  <BarChart3 className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-white mb-4">Chart Preview Tidak Tersedia</h3>
                  <p className="text-slate-400 mb-6">
                    Chart tidak dapat di-embed langsung. Klik tombol di bawah untuk membuka di tab baru.
                  </p>
                  <a
                    href={entry.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-3 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-400 hover:to-blue-500 text-white px-8 py-4 rounded-xl font-bold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-blue-500/25"
                  >
                    <ExternalLink className="w-5 h-5" />
                    Buka Chart di Tab Baru
                  </a>
                </div>
              )}

              {/* Chart Link Info */}
              <div className="bg-slate-800/30 rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-400 text-sm">Chart URL:</p>
                    <p className="text-white font-medium text-sm break-all">
                      {entry.link.length > 60 ? `${entry.link.substring(0, 60)}...` : entry.link}
                    </p>
                  </div>
                  <a
                    href={entry.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 hover:text-blue-300 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 hover:scale-105"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span className="hidden sm:inline">Open External</span>
                  </a>
                </div>
              </div>

              {/* Trade Analysis */}
              <div className="bg-slate-800/30 rounded-xl p-4">
                <h4 className="text-white font-medium mb-3">Trade Analysis</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Lot Size:</span>
                      <span className="text-white font-medium">{entry.lot_size}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Pips:</span>
                      <span className={`font-medium ${entry.pnl_pips >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                        {entry.pnl_pips > 0 ? '+' : ''}{entry.pnl_pips.toFixed(1)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Strategy:</span>
                      <span className="text-white font-medium">{entry.strategy}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Method:</span>
                      <span className="text-white font-medium">{entry.method}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Balance:</span>
                      <span className="text-white font-medium">${entry.current_balance.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Entry Type:</span>
                      <span className={`font-medium ${
                        entry.entry === 'Buy' ? 'text-green-400' : 'text-red-400'
                      }`}>
                        {entry.entry}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Trade Reason */}
              {entry.reason && (
                <div className="bg-slate-800/30 rounded-xl p-4">
                  <h4 className="text-white font-medium mb-3">Trade Reason</h4>
                  <p className="text-slate-300 text-sm leading-relaxed">
                    {entry.reason}
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-slate-800/50 rounded-xl p-8 text-center">
              <BarChart3 className="w-16 h-16 text-slate-600 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-white mb-4">Tidak Ada Chart Link</h3>
              <p className="text-slate-400">
                Entry trading ini tidak memiliki link chart TradingView.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-slate-800/30 px-4 sm:px-6 py-4 border-t border-slate-700/30">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-slate-400 text-sm">
              💡 Tip: Selalu sertakan link chart TradingView untuk analisis yang lebih baik
            </div>
            <button
              onClick={onClose}
              className="bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-white px-6 py-2 rounded-xl font-medium transition-all duration-300 hover:scale-105"
            >
              Tutup Chart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChartViewerModal;