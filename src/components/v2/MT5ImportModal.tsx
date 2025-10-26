import React, { useState } from 'react';
import { Upload, X, FileText, CheckCircle, AlertCircle, Loader, Download } from 'lucide-react';
import { mt5Parser, MT5Trade, ParseResult } from '../../utils/mt5Parser';
import { mt5MultiSheetImportService } from '../../services/mt5MultiSheetImportService';

interface MT5ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportComplete: (trades: MT5Trade[], filename?: string, fileSize?: number) => Promise<void>;
  userId: string;
}

type ImportStep = 'upload' | 'preview' | 'processing' | 'complete';

const MT5ImportModal: React.FC<MT5ImportModalProps> = ({
  isOpen,
  onClose,
  onImportComplete,
  userId,
}) => {
  const [currentStep, setCurrentStep] = useState<ImportStep>('upload');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [parseResult, setParseResult] = useState<ParseResult | null>(null);
  const [selectedTrades, setSelectedTrades] = useState<Set<number>>(new Set());
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string>('');
  const [isDragging, setIsDragging] = useState(false);

  const handleReset = () => {
    setCurrentStep('upload');
    setSelectedFile(null);
    setParseResult(null);
    setSelectedTrades(new Set());
    setError('');
    setIsProcessing(false);
  };

  const handleFileSelect = async (file: File) => {
    console.log('[MT5Import] ========================================');
    console.log('[MT5Import] File selected:', file.name);
    console.log('[MT5Import] File type:', file.type);
    console.log('[MT5Import] File size:', (file.size / 1024 / 1024).toFixed(2), 'MB');
    console.log('[MT5Import] ========================================');
    setError('');
    setIsProcessing(false);

    const validation = mt5Parser.validateFile(file);
    if (!validation.isValid) {
      console.error('[MT5Import] ✗ Validation failed:', validation.error);
      setError(validation.error || 'File tidak valid');
      return;
    }

    console.log('[MT5Import] ✓ File validation passed');
    setSelectedFile(file);
    setIsProcessing(true);

    try {
      let result: ParseResult;
      const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
      console.log('[MT5Import] File extension:', fileExtension);

      if (fileExtension === '.xml') {
        console.log('[MT5Import] Parsing as XML...');
        const content = await mt5Parser.readFileAsText(file);
        result = mt5Parser.parseXML(content);
      } else if (fileExtension === '.xlsx' || fileExtension === '.xls') {
        console.log('[MT5Import] ========================================');
        console.log('[MT5Import] Parsing XLSX - ONLY reading "Positions" sheet');
        console.log('[MT5Import] Deals and Orders sheets will be IGNORED');
        console.log('[MT5Import] ========================================');
        result = await mt5Parser.parseXLSXMultiSheet(file);

        // Check if we have positions data
        if (result.positions && result.positions.length > 0) {
          console.log('[MT5Import] ✓ Found', result.positions.length, 'positions from "Positions" sheet');
          console.log('[MT5Import] ✓ Deals: IGNORED (not processed)');
          console.log('[MT5Import] ✓ Orders: IGNORED (not processed)');

          // Import ONLY Positions to database
          console.log('[MT5Import] Importing ONLY Positions to mt5_positions and journal_history...');
          const importResult = await mt5MultiSheetImportService.importToDatabase(
            userId,
            [], // Deals = empty array (not processed)
            [], // Orders = empty array (not processed)
            result.positions, // ONLY Positions
            file.name
          );

          if (!importResult.success) {
            setError(importResult.error || 'Import failed');
            setIsProcessing(false);
            return;
          }

          console.log('[MT5Import] ✓ Import complete - ONLY Positions data saved!');
          setCurrentStep('complete');
          setIsProcessing(false);

          // Notify parent to refresh
          if (onImportComplete) {
            await onImportComplete([], file.name, file.size);
          }
          return;
        } else {
          // Fallback to old parser if no positions sheet
          console.log('[MT5Import] ❌ No Positions sheet found, using fallback parser...');
          result = await mt5Parser.parseXLSX(file);
        }
      } else {
        console.log('[MT5Import] Parsing as HTML...');
        const content = await mt5Parser.readFileAsText(file);
        result = mt5Parser.parseHTML(content);
      }

      console.log('[MT5Import] Parse result:', result);

      if (!result.success || result.trades.length === 0) {
        const errorMsg = result.errors.join(', ') || 'Tidak ada data trading ditemukan';
        console.error('[MT5Import] Parse failed:', errorMsg);

        // Better error message for users
        let userMessage = errorMsg;
        if (errorMsg.includes('No valid trades') || errorMsg.includes('Tidak ada data trading')) {
          userMessage = `File tidak dapat dibaca dengan benar. Pastikan file adalah MT5 Trade History Report (bukan Summary atau Account Statement).

Tips:
- File harus berisi kolom: Time, Position, Symbol, Type, Volume, Profit
- Export dari MT5: Terminal → Account History → klik kanan → Save as Report → pilih XLSX atau HTML
- Pastikan range tanggal yang dipilih mengandung data trading`;
        }

        setError(userMessage);
        setIsProcessing(false);
        return;
      }

      console.log('[MT5Import] Successfully parsed', result.trades.length, 'trades');
      console.log('[MT5Import] Starting immediate import...');

      // Import langsung tanpa preview
      setCurrentStep('processing');

      try {
        await onImportComplete(result.trades, file.name, file.size);
        console.log('[MT5Import] Import completed successfully');
        setCurrentStep('complete');

        // Auto close after 2 seconds
        setTimeout(() => {
          handleReset();
          onClose();
        }, 2000);
      } catch (importError) {
        console.error('[MT5Import] Import failed:', importError);
        setError(`Gagal import data: ${(importError as Error).message}`);
        setIsProcessing(false);
      }
    } catch (err) {
      const errorMsg = `Error: ${(err as Error).message}`;
      console.error('[MT5Import] Exception during parse:', err);
      setError(errorMsg);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const toggleTradeSelection = (index: number) => {
    const newSelected = new Set(selectedTrades);
    if (newSelected.has(index)) {
      newSelected.delete(index);
    } else {
      newSelected.add(index);
    }
    setSelectedTrades(newSelected);
  };

  const toggleSelectAll = () => {
    if (parseResult) {
      if (selectedTrades.size === parseResult.trades.length) {
        setSelectedTrades(new Set());
      } else {
        const allIndices = new Set(parseResult.trades.map((_, idx) => idx));
        setSelectedTrades(allIndices);
      }
    }
  };

  const handleImport = async () => {
    if (!parseResult || !selectedFile) {
      console.error('[MT5Import] Missing parseResult or selectedFile');
      return;
    }

    console.log('[MT5Import] Starting import of', selectedTrades.size, 'trades');
    setIsProcessing(true);
    setCurrentStep('processing');
    setError('');

    try {
      const tradesToImport = parseResult.trades.filter((_, idx) => selectedTrades.has(idx));
      console.log('[MT5Import] Filtered trades:', tradesToImport.length);

      console.log('[MT5Import] Calling onImportComplete...');
      await onImportComplete(tradesToImport, selectedFile.name, selectedFile.size);

      console.log('[MT5Import] onImportComplete returned successfully');
      console.log('[MT5Import] Setting step to complete...');
      setCurrentStep('complete');
      console.log('[MT5Import] Step set to complete');
    } catch (err) {
      const errorMsg = `Error saat import: ${(err as Error).message}`;
      console.error('[MT5Import] Import failed with error:', err);
      console.error('[MT5Import] Error stack:', (err as Error).stack);
      setError(errorMsg);
      setCurrentStep('preview');
    } finally {
      setIsProcessing(false);
      console.log('[MT5Import] Import process finished, isProcessing set to false');
    }
  };

  const handleClose = () => {
    handleReset();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="v2-glass-card max-w-5xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Import MT5 Trading History</h2>
            <p className="text-sm text-slate-600 mt-1">Upload file HTML dari MetaTrader 5</p>
          </div>
          <button
            onClick={handleClose}
            className="text-slate-400 hover:text-slate-600 transition-colors"
            disabled={isProcessing}
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {currentStep === 'upload' && (
          <div className="space-y-6">
            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              className={`border-2 border-dashed rounded-2xl p-12 text-center transition-all ${
                isDragging
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-slate-300 hover:border-slate-400'
              }`}
            >
              <div className="flex flex-col items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                  <Upload className="w-8 h-8 text-white" />
                </div>
                <div>
                  <p className="text-lg font-semibold text-slate-800 mb-2">
                    Drag & drop file MT5 di sini
                  </p>
                  <p className="text-sm text-slate-600 mb-4">atau</p>
                  <label className="v2-btn v2-btn-primary cursor-pointer">
                    <input
                      type="file"
                      accept=".html,.htm,.xml,.xlsx,.xls"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFileSelect(file);
                      }}
                      className="hidden"
                      disabled={isProcessing}
                    />
                    Pilih File
                  </label>
                </div>
                <p className="text-xs text-slate-500">
                  Format: HTML, XML, XLSX • Maksimal: 1MB
                </p>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-red-800 font-medium">Error</p>
                  <p className="text-red-600 text-sm">{error}</p>
                </div>
              </div>
            )}

            {isProcessing && (
              <div className="flex items-center justify-center gap-3 py-8">
                <Loader className="w-6 h-6 text-blue-500 animate-spin" />
                <p className="text-slate-600">Memproses file...</p>
              </div>
            )}

            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <h4 className="font-semibold text-blue-800 mb-2 flex items-center gap-2">
                <Download className="w-4 h-4" />
                Cara Export Data dari MT5
              </h4>
              <div className="space-y-3">
                <div>
                  <p className="text-sm font-medium text-blue-800 mb-1">Format HTML:</p>
                  <ol className="text-sm text-blue-700 space-y-1 ml-4 list-decimal">
                    <li>Buka platform MetaTrader 5</li>
                    <li>Klik tab "History" di bagian bawah</li>
                    <li>Klik kanan pada area history</li>
                    <li>Pilih "Report" → "HTML (Internet Explorer)"</li>
                  </ol>
                </div>
                <div>
                  <p className="text-sm font-medium text-blue-800 mb-1">Format XML:</p>
                  <ol className="text-sm text-blue-700 space-y-1 ml-4 list-decimal">
                    <li>Klik kanan pada area history</li>
                    <li>Pilih "Report" → "Open XML"</li>
                  </ol>
                </div>
                <div>
                  <p className="text-sm font-medium text-blue-800 mb-1">Format Excel (XLSX):</p>
                  <ol className="text-sm text-blue-700 space-y-1 ml-4 list-decimal">
                    <li>Klik kanan pada area history</li>
                    <li>Pilih "Report" → "Open XML" atau export to Excel</li>
                  </ol>
                </div>
              </div>
            </div>
          </div>
        )}

        {currentStep === 'preview' && parseResult && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-4">
                <p className="text-sm text-slate-600 mb-1">Total Trades</p>
                <p className="text-2xl font-bold text-slate-800">{parseResult.summary.totalTrades}</p>
              </div>
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4">
                <p className="text-sm text-slate-600 mb-1">Win Trades</p>
                <p className="text-2xl font-bold text-green-600">{parseResult.summary.winTrades}</p>
              </div>
              <div className="bg-gradient-to-br from-red-50 to-pink-50 rounded-xl p-4">
                <p className="text-sm text-slate-600 mb-1">Loss Trades</p>
                <p className="text-2xl font-bold text-red-600">{parseResult.summary.lossTrades}</p>
              </div>
              <div className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-xl p-4">
                <p className="text-sm text-slate-600 mb-1">Win Rate</p>
                <p className="text-2xl font-bold text-orange-600">{parseResult.summary.winRate.toFixed(1)}%</p>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={selectedTrades.size === parseResult.trades.length}
                  onChange={toggleSelectAll}
                  className="w-4 h-4 rounded"
                />
                <span className="text-sm font-medium text-slate-700">
                  Pilih Semua ({selectedTrades.size} dari {parseResult.trades.length} trades)
                </span>
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3 text-left">
                        <input
                          type="checkbox"
                          checked={selectedTrades.size === parseResult.trades.length}
                          onChange={toggleSelectAll}
                          className="w-4 h-4 rounded"
                        />
                      </th>
                      <th className="px-4 py-3 text-left font-semibold text-slate-700">Date</th>
                      <th className="px-4 py-3 text-left font-semibold text-slate-700">Time</th>
                      <th className="px-4 py-3 text-left font-semibold text-slate-700">Symbol</th>
                      <th className="px-4 py-3 text-left font-semibold text-slate-700">Type</th>
                      <th className="px-4 py-3 text-left font-semibold text-slate-700">Lot</th>
                      <th className="px-4 py-3 text-left font-semibold text-slate-700">Profit</th>
                      <th className="px-4 py-3 text-left font-semibold text-slate-700">Pips</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {parseResult.trades.map((trade, idx) => (
                      <tr
                        key={idx}
                        className={`hover:bg-slate-50 transition-colors ${
                          selectedTrades.has(idx) ? 'bg-blue-50' : ''
                        }`}
                      >
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            checked={selectedTrades.has(idx)}
                            onChange={() => toggleTradeSelection(idx)}
                            className="w-4 h-4 rounded"
                          />
                        </td>
                        <td className="px-4 py-3 text-slate-700">{trade.date}</td>
                        <td className="px-4 py-3 text-slate-600">{trade.time}</td>
                        <td className="px-4 py-3 font-semibold text-slate-800">{trade.symbol}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            trade.type === 'Buy' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                          }`}>
                            {trade.type}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-700">{trade.lot_size}</td>
                        <td className={`px-4 py-3 font-semibold ${
                          trade.profit >= 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          ${Math.abs(trade.profit).toFixed(2)}
                        </td>
                        <td className={`px-4 py-3 ${
                          trade.pips >= 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {trade.pips > 0 ? '+' : ''}{trade.pips.toFixed(1)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleReset}
                className="v2-btn v2-btn-secondary flex-1"
                disabled={isProcessing}
              >
                Batal
              </button>
              <button
                onClick={handleImport}
                className="v2-btn v2-btn-primary flex-1"
                disabled={selectedTrades.size === 0 || isProcessing}
              >
                Import {selectedTrades.size} Trades
              </button>
            </div>
          </div>
        )}

        {currentStep === 'processing' && (
          <div className="py-16 text-center">
            <div className="flex flex-col items-center gap-6">
              <Loader className="w-16 h-16 text-blue-500 animate-spin" />
              <div>
                <p className="text-xl font-semibold text-slate-800 mb-2">
                  Mengimport trading history...
                </p>
                <p className="text-slate-600">
                  Mohon tunggu, sedang menyimpan data ke database
                </p>
              </div>
            </div>
          </div>
        )}

        {currentStep === 'complete' && (
          <div className="py-16 text-center">
            <div className="flex flex-col items-center gap-6">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center">
                <CheckCircle className="w-10 h-10 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-800 mb-2">
                  Import Berhasil!
                </p>
                <p className="text-slate-600 mb-1">
                  {selectedTrades.size} trades berhasil diimport ke journal Anda
                </p>
                <p className="text-sm text-slate-500">
                  Dashboard akan otomatis ter-update dengan data terbaru
                </p>
              </div>
              <button
                onClick={handleClose}
                className="v2-btn v2-btn-primary"
              >
                Selesai
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MT5ImportModal;
