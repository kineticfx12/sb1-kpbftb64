import React, { useState, useEffect } from 'react';
import { Save, X, Calendar, TrendingUp, TrendingDown, DollarSign, ExternalLink, FileText, Target, BarChart3 } from 'lucide-react';
import { JournalEntry, TradingAccount } from '../../lib/supabase';
import { balanceUtils, TradeFormData } from '../../utils/balanceUtils';

interface JournalFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (formData: Omit<JournalEntry, 'id' | 'trading_account_id' | 'created_at' | 'updated_at'>) => Promise<void>;
  editingEntry?: JournalEntry | null;
  selectedAccount?: TradingAccount | null;
  userEmail: string;
  isLoading?: boolean;
}

const JournalForm: React.FC<JournalFormProps> = ({
  isOpen,
  onClose,
  onSubmit,
  editingEntry,
  selectedAccount,
  userEmail,
  isLoading = false
}) => {
  // Get current time in Asia/Jakarta timezone
  const getCurrentJakartaTime = () => {
    const now = new Date();
    const jakartaTime = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Jakarta' }));
    const hours = String(jakartaTime.getHours()).padStart(2, '0');
    const minutes = String(jakartaTime.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
  };

  const [formData, setFormData] = useState<TradeFormData>({
    date: new Date().toISOString().split('T')[0],
    time: getCurrentJakartaTime(),
    pair_currency: '',
    entry: 'Buy',
    status: 'TP',
    lot_size: 0.01,
    stop_loss_pips: 0,
    take_profit_pips: 0,
    pnl_dollar: 0,
    chart_link: '',
    reason: '',
    strategy: 'Scalping'
  });
  const [formErrors, setFormErrors] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Initialize form data when editing
  useEffect(() => {
    if (editingEntry) {
      setFormData({
        date: editingEntry.date,
        time: editingEntry.time || getCurrentJakartaTime(),
        pair_currency: editingEntry.pair_currency,
        entry: editingEntry.entry,
        status: editingEntry.status,
        lot_size: editingEntry.lot_size,
        stop_loss_pips: 0, // Default since we don't have this field in current schema
        take_profit_pips: 0, // Default since we don't have this field in current schema
        pnl_dollar: Math.abs(editingEntry.pnl_dollar), // Show absolute value, sign determined by status
        chart_link: editingEntry.link || '',
        reason: editingEntry.reason,
        strategy: editingEntry.strategy
      });
    } else {
      // Reset form for new entry
      setFormData({
        date: new Date().toISOString().split('T')[0],
        time: getCurrentJakartaTime(),
        pair_currency: '',
        entry: 'Buy',
        status: 'TP',
        lot_size: 0.01,
        stop_loss_pips: 0,
        take_profit_pips: 0,
        pnl_dollar: 0,
        chart_link: '',
        reason: '',
        strategy: 'Scalping'
      });
    }
    setFormErrors([]);
  }, [editingEntry, isOpen]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormErrors([]); // Clear errors when user types
    
    setFormData(prev => ({
      ...prev,
      [name]: name === 'lot_size' || name === 'stop_loss_pips' || name === 'take_profit_pips' || name === 'pnl_dollar'
        ? parseFloat(value) || 0
        : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate form
    const validation = balanceUtils.validateTradeForm(formData);
    if (!validation.isValid) {
      setFormErrors(validation.errors);
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Calculate PnL with correct sign based on status
      const finalPnL = balanceUtils.calculatePnLWithStatus(formData.pnl_dollar, formData.status);
      
      // Calculate pips from PnL
      const calculatedPips = balanceUtils.calculatePipsFromPnL(
        finalPnL, 
        formData.lot_size, 
        formData.pair_currency
      );

      // Get starting balance from selected account
      const startingBalance = selectedAccount?.initial_balance || 0;

      // Note: current_balance will be calculated automatically by the backend
      // Prepare journal entry data
      const journalData: Omit<JournalEntry, 'id' | 'trading_account_id' | 'created_at' | 'updated_at'> = {
        user_email: userEmail,
        date: formData.date,
        time: formData.time || getCurrentJakartaTime(),
        timezone: 'Asia/Jakarta',
        pair_currency: formData.pair_currency.toUpperCase(),
        lot_size: formData.lot_size,
        balance: startingBalance, // Use starting balance from account
        entry: formData.entry,
        pnl_pips: calculatedPips,
        pnl_dollar: finalPnL,
        current_balance: 0, // Will be calculated automatically by the backend
        link: formData.chart_link || null,
        method: `${formData.entry} ${formData.pair_currency}`, // Auto-generate method
        strategy: formData.strategy,
        status: formData.status,
        reason: formData.reason
      };

      await onSubmit(journalData);
      
      // Reset form after successful submission
      if (!editingEntry) {
        setFormData({
          date: new Date().toISOString().split('T')[0],
          time: getCurrentJakartaTime(),
          pair_currency: '',
          entry: 'Buy',
          status: 'TP',
          lot_size: 0.01,
          stop_loss_pips: 0,
          take_profit_pips: 0,
          pnl_dollar: 0,
          chart_link: '',
          reason: '',
          strategy: 'Scalping'
        });
      }
      
    } catch (error) {
      console.error('Error submitting form:', error);
      setFormErrors(['Terjadi kesalahan saat menyimpan data. Silakan coba lagi.']);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const popularPairs = balanceUtils.getPopularPairs();
  const lotSizeOptions = balanceUtils.getLotSizeOptions();
  const statusDisplay = balanceUtils.getStatusDisplay(formData.status);

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900/95 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-8 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-white mb-2">
              {editingEntry ? 'Edit Trading Entry' : 'Tambah Entry Trading Baru'}
            </h2>
            <p className="text-slate-400">
              {selectedAccount ? `Akun: ${selectedAccount.account_name} (${selectedAccount.broker})` : 'Pilih akun trading'}
            </p>
          </div>
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="text-slate-400 hover:text-white transition-colors duration-300"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form Errors */}
        {formErrors.length > 0 && (
          <div className="bg-red-500/20 border border-red-500/50 rounded-xl p-4 mb-6">
            <h4 className="text-red-400 font-medium mb-2">Perbaiki kesalahan berikut:</h4>
            <ul className="text-red-300 text-sm space-y-1">
              {formErrors.map((error, index) => (
                <li key={index}>• {error}</li>
              ))}
            </ul>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic Trade Info */}
          <div className="bg-slate-800/30 rounded-2xl p-6">
            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-cyan-400" />
              Informasi Trading Dasar
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Date */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Tanggal Trading *
                </label>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleInputChange}
                  className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-all duration-300"
                  required
                />
              </div>

              {/* Time */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Jam Trading (Asia/Jakarta) *
                </label>
                <input
                  type="time"
                  name="time"
                  value={formData.time || ''}
                  onChange={handleInputChange}
                  className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-all duration-300"
                  required
                />
                <p className="text-xs text-slate-400 mt-1">UTC+7</p>
              </div>

              {/* Symbol/Pair */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Symbol / Pair Currency *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    name="pair_currency"
                    value={formData.pair_currency}
                    onChange={handleInputChange}
                    placeholder="XAUUSD, EURUSD, BTCUSD..."
                    className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white placeholder-slate-400 focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-all duration-300"
                    list="popular-pairs"
                    required
                  />
                  <datalist id="popular-pairs">
                    {popularPairs.map(pair => (
                      <option key={pair} value={pair} />
                    ))}
                  </datalist>
                </div>
              </div>

              {/* Entry Type */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Position *
                </label>
                <select
                  name="entry"
                  value={formData.entry}
                  onChange={handleInputChange}
                  className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-all duration-300"
                  required
                >
                  <option value="Buy">Buy (Long)</option>
                  <option value="Sell">Sell (Short)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Trade Details */}
          <div className="bg-slate-800/30 rounded-2xl p-6">
            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-cyan-400" />
              Detail Trading
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Lot Size */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Lot Size *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  name="lot_size"
                  value={formData.lot_size}
                  onChange={handleInputChange}
                  placeholder="0.01"
                  className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white placeholder-slate-400 focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-all duration-300"
                  required
                />
                <p className="text-slate-500 text-xs mt-1">
                  Contoh: 0.01, 0.1, 1.0, 2.5
                </p>
              </div>

              {/* Stop Loss */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Stop Loss (Pips)
                </label>
                <input
                  type="number"
                  step="0.1"
                  name="stop_loss_pips"
                  value={formData.stop_loss_pips}
                  onChange={handleInputChange}
                  placeholder="20.0"
                  className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white placeholder-slate-400 focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-all duration-300"
                />
              </div>

              {/* Take Profit */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Take Profit (Pips)
                </label>
                <input
                  type="number"
                  step="0.1"
                  name="take_profit_pips"
                  value={formData.take_profit_pips}
                  onChange={handleInputChange}
                  placeholder="40.0"
                  className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white placeholder-slate-400 focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-all duration-300"
                />
              </div>

              {/* Strategy */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Strategy *
                </label>
                <select
                  name="strategy"
                  value={formData.strategy}
                  onChange={handleInputChange}
                  className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-all duration-300"
                  required
                >
                  <option value="Scalping">Scalping</option>
                  <option value="Gambling">Gambling</option>
                  <option value="Swing">Swing</option>
                  <option value="Intraday">Intraday</option>
                </select>
              </div>
            </div>
          </div>

          {/* Result & PnL */}
          <div className="bg-slate-800/30 rounded-2xl p-6">
            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-cyan-400" />
              Hasil Trading
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Status */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Status Trading *
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                  className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-all duration-300"
                  required
                >
                  <option value="TP">TP (Take Profit) - Profit</option>
                  <option value="CP">CP (Close Profit) - Profit</option>
                  <option value="BE">BE (Break Even) - Profit</option>
                  <option value="SL">SL (Stop Loss) - Loss</option>
                  <option value="CL">CL (Close Loss) - Loss</option>
                </select>
                <div className="mt-2 flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${
                    formData.status === 'TP' || formData.status === 'CP' || formData.status === 'BE' 
                      ? 'bg-green-400' : 'bg-red-400'
                  }`}></div>
                  <span className={`text-sm font-medium ${statusDisplay.color}`}>
                    {statusDisplay.label} - {
                      formData.status === 'TP' || formData.status === 'CP' || formData.status === 'BE' 
                        ? 'Profit (+)' : 'Loss (-)'
                    }
                  </span>
                </div>
              </div>

              {/* PnL Amount */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  PnL Amount ($) *
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.01"
                    name="pnl_dollar"
                    value={formData.pnl_dollar}
                    onChange={handleInputChange}
                    placeholder="150.00"
                    className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white placeholder-slate-400 focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-all duration-300"
                    required
                  />
                  <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                    <span className={`text-sm font-bold ${
                      formData.status === 'TP' || formData.status === 'CP' || formData.status === 'BE' 
                        ? 'text-green-400' : 'text-red-400'
                    }`}>
                      {formData.status === 'TP' || formData.status === 'CP' || formData.status === 'BE' ? '+' : '-'}
                    </span>
                  </div>
                </div>
                <p className="text-slate-500 text-xs mt-1">
                  Masukkan nominal saja, tanda +/- otomatis sesuai status
                </p>
              </div>
            </div>
          </div>

          {/* Additional Info */}
          <div className="bg-slate-800/30 rounded-2xl p-6">
            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
              <FileText className="w-5 h-5 text-cyan-400" />
              Informasi Tambahan
            </h3>
            
            <div className="space-y-6">
              {/* Chart Link */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Chart Link (TradingView)
                </label>
                <div className="relative">
                  <ExternalLink className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                  <input
                    type="url"
                    name="chart_link"
                    value={formData.chart_link}
                    onChange={handleInputChange}
                    placeholder="https://tradingview.com/chart/..."
                    className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl pl-12 pr-4 py-3 text-white placeholder-slate-400 focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-all duration-300"
                  />
                </div>
              </div>

              {/* Reason */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Reason / Analisis Trading *
                </label>
                <div className="mb-3 p-3 bg-blue-500/10 border border-blue-500/30 rounded-xl">
                  <p className="text-blue-400 text-sm font-medium mb-2">💡 Tips Pengisian Reason:</p>
                  <ul className="text-slate-300 text-xs space-y-1">
                    <li>• Jelaskan setup entry (support/resistance, breakout, pullback)</li>
                    <li>• Analisis teknikal yang digunakan (MA, RSI, Fibonacci, dll)</li>
                    <li>• Kondisi market saat entry (trending, ranging, volatile)</li>
                    <li>• Faktor fundamental yang mempengaruhi (news, event)</li>
                  </ul>
                </div>
                <textarea
                  name="reason"
                  value={formData.reason}
                  onChange={handleInputChange}
                  rows={6}
                  placeholder="Contoh: Take Buy XAUUSD setelah break dari resistance 2650. Konfirmasi dengan RSI oversold dan pullback ke MA 50. Market trending bullish setelah data NFP positif. Setup risk:reward 1:2 dengan SL di 2645 dan TP di 2660..."
                  className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white placeholder-slate-400 focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 resize-none transition-all duration-300"
                  required
                />
                <div className="mt-2 flex items-center gap-2">
                  <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                  <p className="text-yellow-400 text-xs">
                    Data ini akan digunakan untuk analisis mendalam di "Reason Analysis"
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Preview Calculation */}
          {selectedAccount && formData.pnl_dollar > 0 && (
            <div className="bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/30 rounded-2xl p-6">
              <h4 className="text-cyan-400 font-medium mb-4 flex items-center gap-2">
                <Target className="w-5 h-5" />
                Preview Perhitungan Otomatis
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-400">Starting Balance:</span>
                  <span className="text-white font-medium">${selectedAccount.initial_balance.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">PnL Impact:</span>
                  <span className={`font-medium ${
                    formData.status === 'TP' || formData.status === 'CP' || formData.status === 'BE' 
                      ? 'text-green-400' : 'text-red-400'
                  }`}>
                    {formData.status === 'TP' || formData.status === 'CP' || formData.status === 'BE' ? '+' : '-'}
                    ${formData.pnl_dollar.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Estimated Pips:</span>
                  <span className="text-cyan-400 font-medium">
                    {balanceUtils.calculatePipsFromPnL(
                      balanceUtils.calculatePnLWithStatus(formData.pnl_dollar, formData.status),
                      formData.lot_size,
                      formData.pair_currency
                    ).toFixed(1)} pips
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Form Actions */}
          <div className="flex gap-4 pt-6 border-t border-slate-700/30">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-4 px-6 rounded-xl font-medium transition-all duration-300 disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-white py-4 px-6 rounded-xl font-medium transition-all duration-300 hover:scale-105 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  {editingEntry ? 'Updating...' : 'Saving...'}
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  {editingEntry ? 'Update Entry' : 'Simpan Entry'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default JournalForm;