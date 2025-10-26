import React from 'react';
import { CreditCard as Edit, Trash2, ExternalLink, TrendingUp, TrendingDown, BarChart3, Eye } from 'lucide-react';
import { JournalEntry } from '../../lib/supabase';
import { balanceUtils } from '../../utils/balanceUtils';

interface JournalTableProps {
  entries: JournalEntry[];
  onEdit: (entry: JournalEntry) => void;
  onDelete: (id: string) => void;
  isLoading?: boolean;
}

const JournalTable: React.FC<JournalTableProps> = ({
  entries,
  onEdit,
  onDelete,
  isLoading = false
}) => {

  if (isLoading) {
    return (
      <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-slate-700/50">
          <h2 className="text-xl font-bold text-white">Trading Entries</h2>
        </div>
        <div className="p-12 text-center">
          <div className="w-8 h-8 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-400">Loading trading entries...</p>
        </div>
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-slate-700/50">
          <h2 className="text-xl font-bold text-white">Trading Entries</h2>
        </div>
        <div className="p-12 text-center">
          <BarChart3 className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400 text-lg mb-2">Belum ada entry trading</p>
          <p className="text-slate-500">Mulai dengan menambahkan entry pertama Anda</p>
        </div>
      </div>
    );
  }

  // Entries are already sorted by date (newest first) from the database
  // The current_balance field should already be calculated correctly
  const entriesWithBalance = entries
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()); // Show newest first

  return (
    <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl overflow-hidden animate-slide-up">
      {/* Header */}
      <div className="p-6 border-b border-slate-700/50">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-cyan-400" />
            Trading Entries
          </h2>
          <div className="text-slate-400 text-sm">
            Total: {entries.length} trades
          </div>
        </div>
      </div>
      
      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-800/50">
            <tr>
              <th className="text-left p-4 text-slate-300 font-medium">Date</th>
              <th className="text-left p-4 text-slate-300 font-medium">Time</th>
              <th className="text-left p-4 text-slate-300 font-medium">Symbol</th>
              <th className="text-left p-4 text-slate-300 font-medium">Position</th>
              <th className="text-left p-4 text-slate-300 font-medium">Lot Size</th>
              <th className="text-left p-4 text-slate-300 font-medium">Status</th>
              <th className="text-left p-4 text-slate-300 font-medium">PnL ($)</th>
              <th className="text-left p-4 text-slate-300 font-medium">Pips</th>
              <th className="text-left p-4 text-slate-300 font-medium">Balance</th>
              <th className="text-left p-4 text-slate-300 font-medium">Strategy</th>
              <th className="text-left p-4 text-slate-300 font-medium">Chart</th>
              <th className="text-left p-4 text-slate-300 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {entriesWithBalance.map((entry, index) => {
              const statusDisplay = balanceUtils.getStatusDisplay(entry.status);
              const entryDisplay = balanceUtils.getEntryDisplay(entry.entry);
              
              return (
                <tr 
                  key={entry.id} 
                  className="border-t border-slate-700/30 hover:bg-slate-800/30 transition-all duration-300 animate-fade-in"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  {/* Date */}
                  <td className="p-4 text-slate-300">
                    {new Date(entry.date).toLocaleDateString('id-ID', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric'
                    })}
                  </td>

                  {/* Time */}
                  <td className="p-4 text-slate-300 font-mono text-sm">
                    {entry.time || '-'}
                  </td>

                  {/* Symbol */}
                  <td className="p-4">
                    <span className="text-white font-bold text-sm">
                      {entry.pair_currency}
                    </span>
                  </td>

                  {/* Position */}
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${entryDisplay.bgColor} ${entryDisplay.color}`}>
                      {entry.entry}
                    </span>
                  </td>

                  {/* Lot Size */}
                  <td className="p-4 text-slate-300 font-medium">
                    {entry.lot_size}
                  </td>

                  {/* Status */}
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusDisplay.bgColor} ${statusDisplay.color}`}>
                      {entry.status}
                    </span>
                  </td>

                  {/* PnL */}
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      {entry.pnl_dollar >= 0 ? (
                        <TrendingUp className="w-4 h-4 text-green-400" />
                      ) : (
                        <TrendingDown className="w-4 h-4 text-red-400" />
                      )}
                      <span className={`font-bold ${
                        entry.pnl_dollar >= 0 ? 'text-green-400' : 'text-red-400'
                      }`}>
                        ${entry.pnl_dollar >= 0 ? '+' : ''}${entry.pnl_dollar.toFixed(2)}
                      </span>
                    </div>
                  </td>

                  {/* Pips */}
                  <td className="p-4">
                    <span className={`font-medium ${
                      entry.pnl_pips >= 0 ? 'text-green-400' : 'text-red-400'
                    }`}>
                      {entry.pnl_pips > 0 ? '+' : ''}{entry.pnl_pips.toFixed(1)}
                    </span>
                  </td>

                  {/* Current Balance */}
                  <td className="p-4">
                    <span className="text-white font-bold">
                      ${entry.current_balance.toFixed(2)}
                    </span>
                  </td>

                  {/* Strategy */}
                  <td className="p-4">
                    <span className="px-2 py-1 bg-slate-700/50 text-slate-300 rounded-full text-xs font-medium">
                      {entry.strategy}
                    </span>
                  </td>
                 {/* Chart Link */}
                 <td className="p-4">
                   {entry.link ? (
                     <div className="flex items-center gap-2">
                       <a
                         href={entry.link}
                         target="_blank"
                         rel="noopener noreferrer"
                         className="flex items-center gap-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 hover:text-blue-300 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-300 hover:scale-105"
                         title="Open Chart in New Tab"
                       >
                         <Eye className="w-4 h-4" />
                         <span className="hidden sm:inline">View</span>
                       </a>
                     </div>
                   ) : (
                     <span className="text-slate-500 text-sm italic">No Chart</span>
                   )}
                 </td>

                  {/* Actions */}
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      {/* Edit Button */}
                      <button
                        onClick={() => onEdit(entry)}
                        className="p-2 text-slate-400 hover:text-blue-400 hover:bg-blue-500/20 rounded-lg transition-all duration-300"
                        title="Edit Entry"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      
                      {/* Delete Button */}
                      <button
                        onClick={() => onDelete(entry.id)}
                        className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/20 rounded-lg transition-all duration-300"
                        title="Delete Entry"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Table Footer */}
      <div className="p-4 border-t border-slate-700/30 bg-slate-800/30">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-400 rounded-full"></div>
              <span className="text-slate-400">Profit Trades: {entries.filter(e => e.pnl_dollar > 0).length}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-red-400 rounded-full"></div>
              <span className="text-slate-400">Loss Trades: {entries.filter(e => e.pnl_dollar < 0).length}</span>
            </div>
          </div>
          <div className="text-slate-400">
            Showing {entries.length} of {entries.length} entries
          </div>
        </div>
      </div>

    </div>
  );
};

export default JournalTable;