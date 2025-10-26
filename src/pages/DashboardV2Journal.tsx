import React, { useState, useEffect } from 'react';
import { Plus, Search, Filter, Upload, Trash2, AlertTriangle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import MT5ImportModal from '../components/v2/MT5ImportModal';
import ImportTutorialNotification from '../components/v2/ImportTutorialNotification';
import { MT5Trade } from '../utils/mt5Parser';
import { mt5ImportService } from '../services/mt5ImportService';
import { useDataRefresh } from '../contexts/DataRefreshContext';
import '../styles/dashboardv2.css';

interface JournalEntry {
  id: string;
  position_id?: string;
  symbol: string;
  type: string;
  open_time: string;
  close_time?: string;
  volume: number;
  open_price?: number;
  close_price?: number;
  sl?: number;
  tp?: number;
  profit: number;
  pips: number;
  kfp: number;
  commission?: number;
  swap?: number;
}

const DashboardV2Journal: React.FC = () => {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showImportModal, setShowImportModal] = useState(false);
  const [userId, setUserId] = useState<string>('');
  const [importError, setImportError] = useState<string>('');
  const [importSuccess, setImportSuccess] = useState<string>('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [showTutorialNotif, setShowTutorialNotif] = useState(false);
  const { triggerRefresh } = useDataRefresh();

  useEffect(() => {
    loadJournalEntries();
  }, []);

  const loadJournalEntries = async () => {
    try {
      setIsLoading(true);
      const userEmail = localStorage.getItem('userEmail');
      if (!userEmail) {
        console.warn('No user email found');
        setIsLoading(false);
        return;
      }

      const { data: member, error: memberError } = await supabase
        .from('members')
        .select('id')
        .eq('email', userEmail)
        .single();

      if (memberError) {
        console.error('Error fetching member:', memberError);
        setIsLoading(false);
        return;
      }

      if (!member) {
        console.warn('Member not found');
        setIsLoading(false);
        return;
      }

      setUserId(member.id);

      // Fetch from mt5_positions (ONLY Positions sheet data)
      const { data, error } = await supabase
        .from('mt5_positions')
        .select('id, position_id, symbol, type, open_time, close_time, volume, open_price, close_price, sl, tp, profit, pips, kfp, commission, swap')
        .eq('user_id', member.id)
        .order('open_time', { ascending: false })
        .limit(10000);

      if (error) {
        console.error('Error fetching journal entries:', error);
        setImportError('Gagal memuat data journal');
      } else {
        setEntries(data || []);
        console.log('[Journal] Loaded', data?.length || 0, 'entries');
      }
    } catch (error) {
      console.error('Error loading journal:', error);
      setImportError('Terjadi kesalahan saat memuat data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleImportComplete = async (trades: MT5Trade[], filename?: string, fileSize?: number): Promise<void> => {
    console.log('[Journal] ============================================');
    console.log('[Journal] handleImportComplete STARTED');
    console.log('[Journal] Trades count:', trades.length);
    console.log('[Journal] Filename:', filename);
    console.log('[Journal] ============================================');

    try {
      setImportError('');
      setImportSuccess('');

      if (!userId) {
        console.error('[Journal] No userId available');
        setImportError('User ID tidak ditemukan. Silakan refresh halaman.');
        return Promise.resolve();
      }

      console.log('[Journal] Starting database import...');
      const result = await mt5ImportService.importTradesToDatabase(
        userId,
        trades,
        filename || 'MT5_Export.html',
        fileSize || 0
      );

      console.log('[Journal] Database import completed');
      console.log('[Journal] Import result:', result);

      if (result.success) {
        console.log('[Journal] Import SUCCESS - imported', result.importedCount, 'trades');
        setImportSuccess(`Berhasil import ${result.importedCount} trades!`);

        console.log('[Journal] Reloading journal entries...');
        await loadJournalEntries();
        console.log('[Journal] Journal entries reloaded successfully');

        console.log('[Journal] Triggering global refresh...');
        triggerRefresh();
        console.log('[Journal] Global refresh triggered');

        console.log('[Journal] Setting timeout to close modal...');
        setTimeout(() => {
          console.log('[Journal] Timeout executed - closing modal');
          setShowImportModal(false);
          setImportSuccess('');
        }, 2000);

        console.log('[Journal] handleImportComplete COMPLETED SUCCESSFULLY');
        return Promise.resolve();
      } else {
        const errorMsg = result.error || 'Import gagal';
        console.error('[Journal] Import FAILED:', errorMsg);
        setImportError(errorMsg);
        return Promise.resolve();
      }
    } catch (error) {
      const errorMessage = (error as Error).message || 'Terjadi kesalahan saat import';
      console.error('[Journal] EXCEPTION during import:', error);
      console.error('[Journal] Exception stack:', (error as Error).stack);
      setImportError(errorMessage);
      return Promise.resolve();
    }
  };

  const handleDeleteAllData = async () => {
    if (!userId) {
      setImportError('User ID tidak ditemukan. Silakan refresh halaman.');
      return;
    }

    try {
      setIsDeleting(true);
      console.log('[Journal] Deleting all data for user:', userId);

      // Delete from mt5_positions
      const { error: posError } = await supabase
        .from('mt5_positions')
        .delete()
        .eq('user_id', userId);

      if (posError) {
        console.error('[Journal] Error deleting from mt5_positions:', posError);
        throw posError;
      }

      // Delete from journal_history (backward compatibility)
      const { error: journalError } = await supabase
        .from('journal_history')
        .delete()
        .eq('user_id', userId);

      if (journalError) {
        console.error('[Journal] Error deleting from journal_history:', journalError);
        throw journalError;
      }

      console.log('[Journal] ✓ All data deleted successfully');
      setImportSuccess('Semua data berhasil dihapus!');
      setShowDeleteConfirm(false);

      // Reload journal
      await loadJournalEntries();
      triggerRefresh();

      // Clear success message after 3 seconds
      setTimeout(() => {
        setImportSuccess('');
      }, 3000);
    } catch (error) {
      console.error('[Journal] Error deleting data:', error);
      setImportError('Gagal menghapus data: ' + (error as Error).message);
    } finally {
      setIsDeleting(false);
    }
  };

  // Filter entries by search term
  const filteredEntries = entries.filter(entry =>
    entry.symbol.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Calculate pagination
  const totalPages = Math.ceil(filteredEntries.length / rowsPerPage);
  const startIndex = (currentPage - 1) * rowsPerPage;
  const endIndex = startIndex + rowsPerPage;
  const paginatedEntries = filteredEntries.slice(startIndex, endIndex);

  // Reset to page 1 when search term or rows per page changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, rowsPerPage]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRowsPerPageChange = (value: number) => {
    setRowsPerPage(value);
    setCurrentPage(1);
  };

  return (
    <div className="space-y-4 sm:space-y-6 v2-animate-fade">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-0">
        <div>
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-slate-800">Journal Trading</h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1">Track and analyze your trades</p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          {entries.length > 0 && (
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="v2-btn v2-btn-secondary flex items-center gap-2 text-sm text-red-600 hover:text-red-700 hover:bg-red-50"
              title="Delete all trading data"
            >
              <Trash2 className="w-4 h-4" />
              <span className="hidden sm:inline">Clear All</span>
            </button>
          )}
          <button
            onClick={() => setShowTutorialNotif(true)}
            className="v2-btn v2-btn-secondary flex items-center gap-2 flex-1 sm:flex-initial text-sm"
          >
            <Upload className="w-4 h-4" />
            Import MT5
          </button>
        </div>
      </div>

      <div className="v2-glass-card">
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 mb-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by symbol..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="v2-input pl-10 text-sm sm:text-base"
            />
          </div>
          <button className="v2-btn v2-btn-secondary flex items-center justify-center gap-2 text-sm">
            <Filter className="w-4 h-4" />
            Filter
          </button>
        </div>

        <div className="overflow-x-auto -mx-4 sm:mx-0">
          <table className="v2-table min-w-full text-xs sm:text-sm">
            <thead>
              <tr>
                <th className="whitespace-nowrap">Time</th>
                <th className="whitespace-nowrap">Position</th>
                <th className="whitespace-nowrap">Symbol</th>
                <th className="whitespace-nowrap">Type</th>
                <th className="whitespace-nowrap">Volume</th>
                <th className="whitespace-nowrap">Price</th>
                <th className="whitespace-nowrap">S/L</th>
                <th className="whitespace-nowrap">T/P</th>
                <th className="whitespace-nowrap">Time</th>
                <th className="whitespace-nowrap">Price</th>
                <th className="whitespace-nowrap">Commission</th>
                <th className="whitespace-nowrap">Swap</th>
                <th className="whitespace-nowrap">Profit</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={13} className="text-center py-8">
                    <div className="flex justify-center">
                      <div className="w-8 h-8 border-4 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                  </td>
                </tr>
              ) : paginatedEntries.length === 0 ? (
                <tr>
                  <td colSpan={13} className="text-center py-8 text-slate-500">
                    No journal entries found. Start by adding your first trade!
                  </td>
                </tr>
              ) : (
                paginatedEntries.map((entry) => {
                  const openDate = entry.open_time ? new Date(entry.open_time).toLocaleDateString() : '-';
                  const openTime = entry.open_time ? new Date(entry.open_time).toLocaleTimeString() : '-';
                  const closeDate = entry.close_time ? new Date(entry.close_time).toLocaleDateString() : '-';
                  const closeTime = entry.close_time ? new Date(entry.close_time).toLocaleTimeString() : '-';

                  return (
                    <tr key={entry.id}>
                      <td className="whitespace-nowrap text-xs">
                        {openDate} {openTime}
                      </td>
                      <td className="whitespace-nowrap text-xs">{entry.position_id || '-'}</td>
                      <td className="font-semibold whitespace-nowrap text-xs">{entry.symbol}</td>
                      <td className="whitespace-nowrap text-xs">
                        <span className={`v2-badge text-[10px] ${entry.type === 'buy' || entry.type === 'Buy' ? 'v2-badge-success' : 'v2-badge-danger'}`}>
                          {entry.type}
                        </span>
                      </td>
                      <td className="text-xs">{entry.volume}</td>
                      <td className="whitespace-nowrap text-xs">{entry.open_price?.toFixed(5) || '-'}</td>
                      <td className="whitespace-nowrap text-xs">{entry.sl ? entry.sl.toFixed(5) : '-'}</td>
                      <td className="whitespace-nowrap text-xs">{entry.tp ? entry.tp.toFixed(5) : '-'}</td>
                      <td className="whitespace-nowrap text-xs">{closeDate} {closeTime}</td>
                      <td className="whitespace-nowrap text-xs">{entry.close_price?.toFixed(5) || '-'}</td>
                      <td className="text-xs">{entry.commission?.toFixed(2) || '0.00'}</td>
                      <td className="text-xs">{entry.swap?.toFixed(2) || '0.00'}</td>
                      <td className={`whitespace-nowrap font-semibold text-xs ${entry.profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {entry.profit?.toFixed(2) || '0.00'}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        {filteredEntries.length > 0 && (
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-4 px-4 sm:px-0">
            {/* Rows Per Page Selector */}
            <div className="flex items-center gap-2 text-sm">
              <span className="text-slate-600">Rows per page:</span>
              <select
                value={rowsPerPage}
                onChange={(e) => handleRowsPerPageChange(Number(e.target.value))}
                className="v2-input py-1 px-2 text-sm w-20"
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
              <span className="text-slate-500 ml-2">
                Showing {startIndex + 1}-{Math.min(endIndex, filteredEntries.length)} of {filteredEntries.length}
              </span>
            </div>

            {/* Page Navigation */}
            {totalPages > 1 && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="v2-btn v2-btn-secondary px-3 py-1 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>

                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }

                    return (
                      <button
                        key={pageNum}
                        onClick={() => handlePageChange(pageNum)}
                        className={`px-3 py-1 text-sm rounded-lg transition-colors ${
                          currentPage === pageNum
                            ? 'bg-blue-500 text-white font-semibold'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="v2-btn v2-btn-secondary px-3 py-1 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {importError && (
        <div className="fixed top-4 right-4 z-50 bg-red-50 border border-red-200 rounded-xl p-4 shadow-lg max-w-md v2-animate-fade">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0">
              <svg className="w-5 h-5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="flex-1">
              <p className="text-red-800 font-medium text-sm">Import Error</p>
              <p className="text-red-600 text-xs mt-1">{importError}</p>
            </div>
            <button
              onClick={() => setImportError('')}
              className="flex-shrink-0 text-red-400 hover:text-red-600 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {importSuccess && (
        <div className="fixed top-4 right-4 z-50 bg-green-50 border border-green-200 rounded-xl p-4 shadow-lg max-w-md v2-animate-fade">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0">
              <svg className="w-5 h-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="flex-1">
              <p className="text-green-800 font-medium text-sm">Import Berhasil</p>
              <p className="text-green-600 text-xs mt-1">{importSuccess}</p>
            </div>
          </div>
        </div>
      )}

      <ImportTutorialNotification
        isOpen={showTutorialNotif}
        onClose={() => setShowTutorialNotif(false)}
        onProceed={() => {
          setShowTutorialNotif(false);
          setShowImportModal(true);
        }}
      />

      <MT5ImportModal
        isOpen={showImportModal}
        onClose={() => {
          setShowImportModal(false);
          setImportError('');
        }}
        onImportComplete={handleImportComplete}
        userId={userId}
      />

      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="v2-glass-card max-w-md w-full">
            <div className="flex items-start gap-4 mb-6">
              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">Hapus Semua Data?</h3>
                <p className="text-slate-600 text-sm">
                  Tindakan ini akan menghapus <span className="font-bold text-red-600">{entries.length} trading data</span> secara permanen dari database.
                  Data yang terhapus tidak dapat dikembalikan.
                </p>
              </div>
            </div>

            <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-6">
              <p className="text-red-800 text-sm font-medium">⚠️ Peringatan:</p>
              <ul className="text-red-700 text-xs mt-2 space-y-1 ml-4 list-disc">
                <li>Semua data trading history akan dihapus</li>
                <li>Data tidak dapat dikembalikan setelah dihapus</li>
                <li>Pastikan Anda sudah backup jika diperlukan</li>
              </ul>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="v2-btn v2-btn-secondary flex-1"
                disabled={isDeleting}
              >
                Batal
              </button>
              <button
                onClick={handleDeleteAllData}
                className="v2-btn flex-1 bg-red-600 hover:bg-red-700 text-white"
                disabled={isDeleting}
              >
                {isDeleting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Menghapus...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4 mr-2" />
                    Ya, Hapus Semua
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardV2Journal;
