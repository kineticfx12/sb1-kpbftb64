import React, { useState, useEffect } from 'react';
import { History, FileText, CheckCircle, XCircle, Trash2, AlertTriangle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { mt5ImportService } from '../services/mt5ImportService';
import '../styles/dashboardv2.css';

interface ImportLog {
  id: string;
  filename: string;
  total_trades: number;
  imported_trades: number;
  file_size: number;
  status: string;
  error_message: string | null;
  created_at: string;
}

const DashboardV2ImportHistory: React.FC = () => {
  const [logs, setLogs] = useState<ImportLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [userId, setUserId] = useState<string>('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    loadImportHistory();
  }, []);

  const loadImportHistory = async () => {
    try {
      const userEmail = localStorage.getItem('userEmail');
      if (!userEmail) return;

      const { data: member } = await supabase
        .from('members')
        .select('id')
        .eq('email', userEmail)
        .single();

      if (!member) return;

      setUserId(member.id);

      const result = await mt5ImportService.getImportHistory(member.id, 50);
      if (result.success) {
        setLogs(result.data);
      }
    } catch (error) {
      console.error('Error loading import history:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteImport = async (logId: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus import ini? Semua trades dari import ini akan dihapus.')) {
      return;
    }

    setDeletingId(logId);
    try {
      const result = await mt5ImportService.deleteImportBatch(logId, userId);
      if (result.success) {
        setLogs(logs.filter(log => log.id !== logId));
      } else {
        alert(`Error: ${result.error}`);
      }
    } catch (error) {
      alert(`Error: ${(error as Error).message}`);
    } finally {
      setDeletingId(null);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleString('id-ID', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-4 sm:space-y-6 v2-animate-fade">
      <div>
        <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-slate-800 flex items-center gap-2">
          <History className="w-6 h-6 sm:w-8 sm:h-8" />
          Import History
        </h1>
        <p className="text-sm sm:text-base text-slate-600 mt-1">
          Riwayat import file MT5 trading history
        </p>
      </div>

      <div className="v2-glass-card">
        {isLoading ? (
          <div className="text-center py-12">
            <div className="flex justify-center mb-4">
              <div className="w-12 h-12 border-4 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
            </div>
            <p className="text-slate-600">Loading history...</p>
          </div>
        ) : logs.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-slate-100 flex items-center justify-center">
              <FileText className="w-8 h-8 text-slate-400" />
            </div>
            <p className="text-slate-600 font-medium mb-2">Belum ada riwayat import</p>
            <p className="text-sm text-slate-500">
              Import file MT5 HTML untuk melihat riwayat di sini
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {logs.map((log) => (
              <div
                key={log.id}
                className="border border-slate-200 rounded-xl p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <FileText className="w-5 h-5 text-blue-500 flex-shrink-0" />
                      <h3 className="font-semibold text-slate-800 truncate">
                        {log.filename}
                      </h3>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                      <div>
                        <p className="text-xs text-slate-500">Total Trades</p>
                        <p className="text-sm font-semibold text-slate-700">
                          {log.total_trades}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Imported</p>
                        <p className="text-sm font-semibold text-green-600">
                          {log.imported_trades}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">File Size</p>
                        <p className="text-sm font-semibold text-slate-700">
                          {formatFileSize(log.file_size)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Status</p>
                        <div className="flex items-center gap-1">
                          {log.status === 'success' ? (
                            <>
                              <CheckCircle className="w-4 h-4 text-green-500" />
                              <span className="text-sm font-semibold text-green-600">
                                Success
                              </span>
                            </>
                          ) : log.status === 'failed' ? (
                            <>
                              <XCircle className="w-4 h-4 text-red-500" />
                              <span className="text-sm font-semibold text-red-600">
                                Failed
                              </span>
                            </>
                          ) : (
                            <>
                              <AlertTriangle className="w-4 h-4 text-yellow-500" />
                              <span className="text-sm font-semibold text-yellow-600">
                                Pending
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <p className="text-xs text-slate-500">
                        {formatDate(log.created_at)}
                      </p>
                      {log.status === 'success' && (
                        <button
                          onClick={() => handleDeleteImport(log.id)}
                          disabled={deletingId === log.id}
                          className="flex items-center gap-1 text-xs text-red-600 hover:text-red-700 font-medium transition-colors disabled:opacity-50"
                        >
                          {deletingId === log.id ? (
                            <>
                              <div className="w-3 h-3 border-2 border-red-600 border-t-transparent rounded-full animate-spin"></div>
                              Deleting...
                            </>
                          ) : (
                            <>
                              <Trash2 className="w-3 h-3" />
                              Hapus Import
                            </>
                          )}
                        </button>
                      )}
                    </div>

                    {log.error_message && (
                      <div className="mt-3 bg-red-50 border border-red-200 rounded-lg p-3">
                        <p className="text-xs text-red-700">
                          <strong>Error:</strong> {log.error_message}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="v2-glass-card bg-blue-50 border-blue-200">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0">
            <History className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1">
            <h4 className="font-semibold text-blue-800 mb-1">Tentang Import History</h4>
            <p className="text-sm text-blue-700">
              Setiap kali Anda mengimport file HTML dari MT5, sistem akan mencatat aktivitas tersebut.
              Anda dapat menghapus import tertentu jika terjadi kesalahan, dan semua trades yang terkait
              dengan import tersebut akan dihapus dari journal Anda.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardV2ImportHistory;
