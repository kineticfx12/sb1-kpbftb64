import React, { useState } from 'react';
import { X, AlertCircle, CheckCircle, Send } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface RedeemFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  reward: {
    id: string;
    name: string;
    points_required: number;
  };
  userPoints: number;
}

interface FormData {
  accountId: string;
  accountEmail: string;
  accountType: string;
  investorId: string;
  investorPassword: string;
  serverName: string;
  withdrawalAmount: number;
}

const RedeemFormModal: React.FC<RedeemFormModalProps> = ({ isOpen, onClose, reward, userPoints }) => {
  const [formData, setFormData] = useState<FormData>({
    accountId: '',
    accountEmail: '',
    accountType: 'real',
    investorId: '',
    investorPassword: '',
    serverName: '',
    withdrawalAmount: 0,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [invoiceId, setInvoiceId] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;

    if (name === 'withdrawalAmount') {
      const numValue = parseFloat(value) || 0;
      setFormData({
        ...formData,
        [name]: numValue,
      });
    } else {
      setFormData({
        ...formData,
        [name]: value,
      });
    }
    setError('');
  };

  const validateForm = (): boolean => {
    if (!formData.accountId.trim()) {
      setError('Account ID is required');
      return false;
    }
    if (!formData.accountEmail.trim()) {
      setError('Account Email is required');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.accountEmail)) {
      setError('Please enter a valid email address');
      return false;
    }
    if (!formData.investorId.trim()) {
      setError('Investor ID is required');
      return false;
    }
    if (!formData.investorPassword.trim()) {
      setError('Investor Password is required');
      return false;
    }
    if (!formData.serverName.trim()) {
      setError('Server Name is required');
      return false;
    }
    if (formData.withdrawalAmount <= 0) {
      setError('Please enter a valid withdrawal amount');
      return false;
    }
    if (formData.withdrawalAmount > userPoints) {
      setError(`Insufficient KFP points. You have ${userPoints.toFixed(0)} KFP, but requesting ${formData.withdrawalAmount} KFP.`);
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsSubmitting(true);
    setError('');

    try {
      const userEmail = localStorage.getItem('userEmail');
      if (!userEmail) {
        throw new Error('User not authenticated');
      }

      const { data: member } = await supabase
        .from('members')
        .select('id')
        .eq('email', userEmail)
        .single();

      if (!member) {
        throw new Error('Member not found');
      }

      if (userPoints < formData.withdrawalAmount) {
        throw new Error(`Insufficient KFP points. You have ${userPoints.toFixed(0)} KFP, but requesting ${formData.withdrawalAmount} KFP.`);
      }

      const { data: invoiceData, error: invoiceError } = await supabase
        .rpc('generate_invoice_id');

      if (invoiceError) throw invoiceError;

      const generatedInvoiceId = invoiceData || `INV-${Date.now()}`;

      const { data: deductResult, error: deductError } = await supabase
        .rpc('deduct_kfp_on_submission', {
          p_user_id: member.id,
          p_points_to_deduct: formData.withdrawalAmount
        });

      if (deductError) {
        console.error('Deduction error:', deductError);
        throw new Error(deductError.message || 'Failed to deduct KFP points');
      }

      if (!deductResult) {
        throw new Error('Insufficient KFP balance. Please check your KFP points.');
      }

      const { error: insertError } = await supabase
        .from('redeem_requests')
        .insert([{
          user_id: member.id,
          reward_id: reward.id,
          points_spent: formData.withdrawalAmount,
          account_id: formData.accountId,
          account_email: formData.accountEmail,
          account_type: formData.accountType,
          investor_id: formData.investorId,
          investor_password: formData.investorPassword,
          server_name: formData.serverName,
          invoice_id: generatedInvoiceId,
          status: 'pending',
        }]);

      if (insertError) {
        console.error('Insert error, rolling back KFP deduction:', insertError);
        console.error('Insert error details:', {
          message: insertError.message,
          details: insertError.details,
          hint: insertError.hint,
          code: insertError.code
        });

        try {
          await supabase.rpc('deduct_kfp_on_submission', {
            p_user_id: member.id,
            p_points_to_deduct: -formData.withdrawalAmount
          });
        } catch (rollbackError) {
          console.error('Rollback error:', rollbackError);
        }

        throw new Error(`Failed to create request: ${insertError.message}. Your KFP points have been refunded.`);
      }

      setInvoiceId(generatedInvoiceId);
      setShowSuccess(true);
    } catch (err) {
      console.error('Error submitting redeem request:', err);
      setError(err instanceof Error ? err.message : 'Failed to submit request');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setFormData({
      accountId: '',
      accountEmail: '',
      accountType: 'real',
      investorId: '',
      investorPassword: '',
      serverName: '',
      withdrawalAmount: 0,
    });
    setError('');
    setShowSuccess(false);
    setInvoiceId('');
    onClose();
  };

  if (showSuccess) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fadeIn">
        <div
          className="absolute inset-0 bg-black/40 backdrop-blur-md"
          onClick={handleClose}
        />

        <div className="relative bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden border border-white/20 animate-slideUp">
          <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 via-transparent to-blue-500/10 pointer-events-none" />

          <div className="relative p-8">
            <div className="flex justify-center mb-6">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg">
                <CheckCircle className="w-10 h-10 text-white" />
              </div>
            </div>

            <h2 className="text-2xl font-bold text-center text-slate-800 mb-2">
              Request Submitted Successfully!
            </h2>

            <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-6 mb-6 border border-blue-100">
              <div className="text-center mb-4">
                <p className="text-sm text-slate-600 mb-2">Your Invoice ID</p>
                <p className="text-2xl font-bold text-blue-600 tracking-wide">{invoiceId}</p>
              </div>

              <div className="bg-white/80 rounded-xl p-4 text-sm text-slate-700 space-y-2">
                <p className="font-semibold text-slate-800">Important Instructions:</p>
                <ol className="list-decimal list-inside space-y-2 text-xs sm:text-sm">
                  <li>Processing time: 24-48 hours</li>
                  <li>Send your Invoice ID to <a href="https://t.me/kineticfx" target="_blank" rel="noopener noreferrer" className="font-bold text-blue-600 hover:underline">@kineticfx</a> on Telegram</li>
                  <li>Admin will verify your trading history with MT5 records</li>
                  <li>We maintain integrity by ensuring honest trading practices</li>
                  <li>Without Telegram confirmation, processing may take up to 7 business days</li>
                </ol>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleClose}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-slate-600 to-slate-700 text-white rounded-xl font-semibold hover:from-slate-700 hover:to-slate-800 transition-all shadow-lg hover:shadow-xl"
              >
                Close
              </button>
              <a
                href="https://t.me/kineticfx"
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-blue-800 transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                Contact Admin
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fadeIn">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-md"
        onClick={handleClose}
      />

      <div className="relative bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden border border-white/20 animate-slideUp">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 via-transparent to-blue-500/10 pointer-events-none" />

        <div className="relative">
          <div className="sticky top-0 bg-gradient-to-r from-purple-600 to-blue-600 text-white p-6 flex items-center justify-between z-10">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold">Redeem Reward</h2>
              <p className="text-sm text-purple-100 mt-1">{reward.name}</p>
            </div>
            <button
              onClick={handleClose}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="p-6 overflow-y-auto max-h-[calc(90vh-180px)]">
            <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-2xl p-4 sm:p-6 mb-6">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-6 h-6 text-amber-600 flex-shrink-0 mt-1" />
                <div className="text-sm text-slate-700 space-y-2">
                  <p className="font-semibold text-slate-800">Harap Dibaca dengan Teliti:</p>
                  <p>Mohon isi semua kolom yang diperlukan dengan akurat. Proses verifikasi membutuhkan waktu <span className="font-bold text-amber-700">24-48 jam</span>.</p>
                  <p>Tim admin kami akan melakukan pengecekan menyeluruh terhadap riwayat trading Anda dengan data MT5 untuk memastikan integritas dan keaslian data.</p>
                  <p className="font-semibold text-amber-700">Kami menghargai trader yang jujur dan menjaga praktik trading yang etis. Segala bentuk perubahan manual pada data trading akan mengakibatkan penolakan permintaan.</p>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-red-50 to-rose-50 border-2 border-red-300 rounded-2xl p-4 sm:p-6 mb-6">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-1" />
                <div className="text-sm text-slate-700 space-y-3">
                  <p className="font-bold text-red-800">⚠️ Peringatan Penting:</p>

                  <div className="bg-white/70 rounded-xl p-3 border border-red-200">
                    <p className="font-semibold text-slate-800 mb-1.5">Ketidaksesuaian ID dan Email:</p>
                    <p className="text-slate-700">Jika <span className="font-bold text-red-700">Account ID</span> dan <span className="font-bold text-red-700">Account Email</span> tidak sesuai, <span className="font-bold text-red-800">AUC berisiko terkirim ke akun orang lain</span>. Pastikan data yang Anda masukkan benar dan milik Anda sendiri.</p>
                  </div>

                  <div className="bg-white/70 rounded-xl p-3 border border-red-200">
                    <p className="font-semibold text-slate-800 mb-1.5">Status Keanggotaan IB:</p>
                    <p className="text-slate-700">Pastikan Anda terdaftar dalam program <span className="font-bold text-blue-700">Introducing Broker (IB)</span> kami.</p>
                    <p className="text-slate-700 mt-2">
                      <span className="font-bold text-red-700">Jika TIDAK terdaftar:</span> Akan ada potongan 30% dari total hadiah. Anda hanya akan menerima <span className="font-bold text-green-700">70%</span> dari hadiah KFP yang ditukarkan ke AUC.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Account ID <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="accountId"
                    value={formData.accountId}
                    onChange={handleInputChange}
                    placeholder="e.g., 12345678"
                    className="w-full px-4 py-3 bg-white/80 border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all text-slate-800 placeholder-slate-400"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Account Email <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    name="accountEmail"
                    value={formData.accountEmail}
                    onChange={handleInputChange}
                    placeholder="your@email.com"
                    className="w-full px-4 py-3 bg-white/80 border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all text-slate-800 placeholder-slate-400"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Account Type <span className="text-red-500">*</span>
                </label>
                <select
                  name="accountType"
                  value={formData.accountType}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-white/80 border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all text-slate-800"
                  required
                >
                  <option value="real">Real Account</option>
                  <option value="demo">Demo Account</option>
                  <option value="contest">Contest Account</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Investor ID <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="investorId"
                    value={formData.investorId}
                    onChange={handleInputChange}
                    placeholder="Investor account ID"
                    className="w-full px-4 py-3 bg-white/80 border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all text-slate-800 placeholder-slate-400"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Investor Password <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="password"
                    name="investorPassword"
                    value={formData.investorPassword}
                    onChange={handleInputChange}
                    placeholder="Read-only password"
                    className="w-full px-4 py-3 bg-white/80 border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all text-slate-800 placeholder-slate-400"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Server Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="serverName"
                  value={formData.serverName}
                  onChange={handleInputChange}
                  placeholder="e.g., Exness-MT5Real"
                  className="w-full px-4 py-3 bg-white/80 border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all text-slate-800 placeholder-slate-400"
                  required
                />
              </div>

              <div className="bg-gradient-to-r from-purple-50 to-blue-50 border-2 border-purple-200 rounded-2xl p-4 sm:p-6">
                <label className="block text-sm font-bold text-slate-800 mb-3">
                  Withdrawal Amount (KFP) <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-4 mb-3">
                  <div className="flex-1">
                    <input
                      type="number"
                      name="withdrawalAmount"
                      value={formData.withdrawalAmount || ''}
                      onChange={handleInputChange}
                      placeholder="Enter KFP amount"
                      min="1"
                      max={userPoints}
                      step="1"
                      className="w-full px-4 py-3 bg-white border-2 border-purple-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all text-slate-800 placeholder-slate-400 font-semibold text-lg"
                      required
                    />
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-slate-600 font-medium">Available</div>
                    <div className="text-2xl font-bold text-purple-600">{userPoints.toFixed(0)}</div>
                    <div className="text-xs text-slate-500">KFP</div>
                  </div>
                </div>
                <div className="bg-white/70 rounded-xl p-3 border border-purple-200">
                  <p className="text-xs text-slate-600 mb-1">💡 <span className="font-semibold">How it works:</span></p>
                  <p className="text-xs text-slate-600">If you have <span className="font-bold text-purple-600">3000 KFP</span> and request <span className="font-bold text-blue-600">2000 KFP</span>, only <span className="font-bold text-red-600">2000 KFP</span> will be deducted. You'll have <span className="font-bold text-green-600">1000 KFP</span> remaining.</p>
                </div>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3 pt-4">
                <button
                  type="button"
                  onClick={handleClose}
                  className="flex-1 px-6 py-3 bg-slate-200 text-slate-700 rounded-xl font-semibold hover:bg-slate-300 transition-all"
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-semibold hover:from-purple-700 hover:to-blue-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? 'Processing...' : 'Submit Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RedeemFormModal;
