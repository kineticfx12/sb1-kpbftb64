import React, { useState, useEffect } from 'react';
import { Plus, BarChart3, TrendingUp, DollarSign } from 'lucide-react';
import { journalService, JournalEntry, TradingAccount } from '../lib/supabase';
import { Member } from '../lib/supabase';
import { balanceUtils } from '../utils/balanceUtils';
import JournalForm from './journal/JournalForm';
import JournalTable from './journal/JournalTable';
import ConsistencyScoreChart from './charts/ConsistencyScoreChart';
import MajorityWinScoreChart from './charts/MajorityWinScoreChart';

interface JournalTradingProps {
  selectedAccountId?: string;
  memberData?: Member | null;
  userEmail: string;
  selectedAccount?: TradingAccount | null;
}

const JournalTrading: React.FC<JournalTradingProps> = ({ 
  selectedAccountId = '', 
  memberData, 
  userEmail,
  selectedAccount 
}) => {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<JournalEntry | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState<{
    isOpen: boolean;
    entryId: string;
    entryPair: string;
    entryDate: string;
  }>({
    isOpen: false,
    entryId: '',
    entryPair: '',
    entryDate: ''
  });

  // Load data from database on component mount
  useEffect(() => {
    if (selectedAccountId) {
      loadEntries();
    }
  }, [selectedAccountId]);

  const loadEntries = async () => {
    if (!selectedAccountId) return;
    
    setIsLoading(true);
    const result = await journalService.getAccountEntries(selectedAccountId);
    if (result.success && result.entries) {
      setEntries(result.entries);
    } else {
      console.error('Error loading entries:', result.error);
    }
    setIsLoading(false);
  };

  const handleFormSubmit = async (formData: Omit<JournalEntry, 'id' | 'trading_account_id' | 'created_at' | 'updated_at'>) => {
    try {
      if (editingEntry) {
        // Update existing entry
        const result = await journalService.updateEntry(editingEntry.id, formData);
        if (result.success) {
          await loadEntries(); // Reload entries to recalculate balances
          setEditingEntry(null);
          setIsFormOpen(false);
        } else {
          throw new Error(result.error || 'Failed to update entry');
        }
      } else {
        // Create new entry
        const result = await journalService.createEntry(selectedAccountId, formData);
        if (result.success) {
          await loadEntries(); // Reload entries to recalculate balances
          setIsFormOpen(false);
        } else {
          throw new Error(result.error || 'Failed to create entry');
        }
      }
    } catch (error) {
      console.error('Error submitting form:', error);
      throw error; // Re-throw to be handled by form component
    }
  };

  const handleEdit = (entry: JournalEntry) => {
    setEditingEntry(entry);
    setIsFormOpen(true);
  };

  const handleDelete = async (id: string) => {
    const entry = entries.find(e => e.id === id);
    if (entry) {
      setDeleteConfirmation({
        isOpen: true,
        entryId: id,
        entryPair: entry.pair_currency,
        entryDate: new Date(entry.date).toLocaleDateString('id-ID')
      });
    }
  };

  const confirmDelete = async () => {
    setIsLoading(true);
    try {
      const result = await journalService.deleteEntry(deleteConfirmation.entryId);
      if (result.success) {
        await loadEntries(); // Reload entries
      } else {
        alert('Error deleting entry: ' + result.error);
      }
    } catch (error) {
      console.error('Delete error:', error);
      alert('Terjadi kesalahan saat menghapus entry. Silakan coba lagi.');
    }
    setDeleteConfirmation({
      isOpen: false,
      entryId: '',
      entryPair: '',
      entryDate: ''
    });
    setIsLoading(false);
  };

  const cancelDelete = () => {
    setDeleteConfirmation({
      isOpen: false,
      entryId: '',
      entryPair: '',
      entryDate: ''
    });
  };

  const openForm = () => {
    setEditingEntry(null);
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingEntry(null);
  };

  // Calculate statistics using balanceUtils
  const stats = balanceUtils.calculateTradingStats(entries);

  // Calculate consistency score data
  const profitTrades = entries.filter(entry => entry.pnl_dollar > 0);
  const largestProfit = profitTrades.length > 0 ? Math.max(...profitTrades.map(t => t.pnl_dollar)) : 0;
  const totalProfit = profitTrades.reduce((sum, trade) => sum + trade.pnl_dollar, 0);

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
    <div className="space-y-8 p-4 md:p-6">
      {/* Header */}
      <div className="flex items-center justify-between animate-fade-in">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Journal Trading</h1>
          <p className="text-slate-400">Kelola dan analisis performa trading Anda</p>
          {selectedAccount && (
            <div className="mt-2 flex items-center gap-2 text-sm">
              <div className="w-2 h-2 bg-cyan-400 rounded-full"></div>
              <span className="text-slate-300">
                {selectedAccount.account_name} • Starting Balance: ${selectedAccount.initial_balance.toFixed(2)}
              </span>
            </div>
          )}
        </div>
        <button
          onClick={openForm}
          disabled={memberData?.is_suspended || isLoading}
          className="flex items-center gap-2 bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
          title={memberData?.is_suspended ? 'Account suspended - Cannot add new trades' : 'Add new trading entry'}
        >
          <Plus className="w-5 h-5" />
          {memberData?.is_suspended ? 'Suspended - Cannot Add' : 'Tambah Entry'}
        </button>
      </div>

      {/* Enhanced Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-slide-up">
        <div className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 backdrop-blur-sm border border-blue-500/20 rounded-2xl p-6 hover:border-blue-400/30 transition-all duration-300">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
              <BarChart3 className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-slate-400 text-sm font-medium">Total Trades</p>
              <p className="text-2xl font-bold text-white">{stats.totalTrades}</p>
              <p className="text-blue-400 text-xs">All time</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-500/10 to-green-600/5 backdrop-blur-sm border border-green-500/20 rounded-2xl p-6 hover:border-green-400/30 transition-all duration-300">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-slate-400 text-sm font-medium">Win Rate</p>
              <p className="text-2xl font-bold text-white">{stats.winRate.toFixed(1)}%</p>
              <p className="text-green-400 text-xs">{stats.winningTrades}W / {stats.losingTrades}L</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-cyan-500/10 to-cyan-600/5 backdrop-blur-sm border border-cyan-500/20 rounded-2xl p-6 hover:border-cyan-400/30 transition-all duration-300">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-r from-cyan-500 to-cyan-600 rounded-xl flex items-center justify-center shadow-lg">
              <DollarSign className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-slate-400 text-sm font-medium">Total P&L</p>
              <p className={`text-2xl font-bold ${stats.totalPnL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                ${stats.totalPnL >= 0 ? '+' : ''}${stats.totalPnL.toFixed(2)}
              </p>
              <p className="text-cyan-400 text-xs">Net profit/loss</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-500/10 to-purple-600/5 backdrop-blur-sm border border-purple-500/20 rounded-2xl p-6 hover:border-purple-400/30 transition-all duration-300">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-slate-400 text-sm font-medium">Total Pips</p>
              <p className={`text-2xl font-bold ${stats.totalPips >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {stats.totalPips > 0 ? '+' : ''}{stats.totalPips.toFixed(1)}
              </p>
              <p className="text-purple-400 text-xs">Pip performance</p>
            </div>
          </div>
        </div>
      </div>

      {/* Consistency Score Chart */}
      <div className="animate-slide-up" style={{ animationDelay: '0.2s' }}>
        <ConsistencyScoreChart
          largestProfit={largestProfit}
          totalProfit={totalProfit}
          isLoading={isLoading}
        />
      </div>

      {/* Majority Win Score Chart */}
      <div className="animate-slide-up" style={{ animationDelay: '0.3s' }}>
        <MajorityWinScoreChart
          entries={entries}
          isLoading={isLoading}
        />
      </div>

      {/* Journal Form Modal */}
      <JournalForm
        isOpen={isFormOpen}
        onClose={closeForm}
        onSubmit={handleFormSubmit}
        editingEntry={editingEntry}
        selectedAccount={selectedAccount}
        userEmail={userEmail}
        isLoading={isLoading}
      />

      {/* Journal Table */}
      <JournalTable
        entries={entries}
        onEdit={handleEdit}
        onDelete={handleDelete}
        isLoading={isLoading}
      />

      {/* Delete Confirmation Modal */}
      {deleteConfirmation.isOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900/95 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-8 max-w-md w-full">
            <div className="text-center">
              {/* Warning Icon */}
              <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-8 h-8 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              
              {/* Title */}
              <h3 className="text-xl font-bold text-white mb-4">
                Konfirmasi Hapus Entry
              </h3>
              
              {/* Message */}
              <p className="text-slate-400 mb-2">
                Apakah Anda yakin ingin menghapus entry ini?
              </p>
              
              {/* Entry Details */}
              <div className="bg-slate-800/50 rounded-xl p-4 mb-6">
                <div className="text-sm text-slate-300">
                  <div className="flex justify-between items-center mb-2">
                    <span>Pair:</span>
                    <span className="font-medium text-white">{deleteConfirmation.entryPair}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Date:</span>
                    <span className="font-medium text-white">{deleteConfirmation.entryDate}</span>
                  </div>
                </div>
              </div>
              
              <p className="text-red-400 text-sm mb-6">
                Data yang dihapus tidak dapat dikembalikan!
              </p>
              
              {/* Action Buttons */}
              <div className="flex gap-4">
                <button
                  onClick={cancelDelete}
                  disabled={isLoading}
                  className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-3 px-6 rounded-xl font-medium transition-all duration-300 disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  onClick={confirmDelete}
                  disabled={isLoading}
                  className="flex-1 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-400 hover:to-red-500 text-white py-3 px-6 rounded-xl font-medium transition-all duration-300 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Menghapus...
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                      Ya, Hapus
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default JournalTrading;