import React, { useState } from 'react';
import { X, DollarSign, AlertCircle, CheckCircle, Info, Server, Key, Mail } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface RequestPayoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  userEmail: string;
  currentKFP: number;
  onSuccess: () => void;
}

const RequestPayoutModal: React.FC<RequestPayoutModalProps> = ({
  isOpen,
  onClose,
  userId,
  userEmail,
  currentKFP,
  onSuccess,
}) => {
  const [accountId, setAccountId] = useState('');
  const [isUnderPartner, setIsUnderPartner] = useState(true);
  const [accountType, setAccountType] = useState('Standard');
  const [exnessEmail, setExnessEmail] = useState('');
  const [investorPassword, setInvestorPassword] = useState('');
  const [server, setServer] = useState('');
  const [kfpPoints, setKfpPoints] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const accountTypes = ['Standard', 'Pro', 'Raw Spread', 'Zero'];
  const kfpLivePrice = 1;


  const handleSubmit = async () => {
    setError('');

    const points = parseFloat(kfpPoints);
    if (!kfpPoints || points <= 0 || isNaN(points)) {
      setError('Mohon masukkan jumlah KFP yang valid');
      return;
    }

    // Minimum KFP requirement: 1000 KFP
    if (points < 1000) {
      setError('Minimum payout adalah 1000 KFP');
      return;
    }

    if (points > currentKFP) {
      setError(`KFP tidak mencukupi. Anda memiliki ${currentKFP.toFixed(2)} KFP`);
      return;
    }

    // Check if user has at least 1000 KFP total
    if (currentKFP < 1000) {
      setError('Anda memerlukan minimal 1000 KFP untuk melakukan payout');
      return;
    }

    if (!accountId.trim()) {
      setError('Mohon masukkan Exness Account ID Anda');
      return;
    }

    if (!accountType) {
      setError('Mohon pilih tipe akun');
      return;
    }

    if (!exnessEmail.trim() || !exnessEmail.includes('@')) {
      setError('Mohon masukkan email Exness yang valid');
      return;
    }

    if (!investorPassword.trim()) {
      setError('Mohon masukkan investor password');
      return;
    }

    if (!server.trim()) {
      setError('Mohon masukkan nama trading server');
      return;
    }

    setLoading(true);

    try {
      // Check if user has any pending payout requests (only block if still pending)
      const { data: pendingRequests, error: pendingError } = await supabase
        .from('payout_requests')
        .select('id, status, created_at')
        .eq('user_email', userEmail)
        .eq('status', 'Pending')
        .order('created_at', { ascending: false })
        .limit(1);

      if (pendingError) {
        console.error('Error checking pending requests:', pendingError);
      }

      if (pendingRequests && pendingRequests.length > 0) {
        setError('Anda masih memiliki permintaan payout yang sedang diproses. Mohon tunggu hingga disetujui atau ditolak sebelum membuat permintaan baru.');
        setLoading(false);
        return;
      }

      // Get user_id from members table first
      const { data: memberData, error: memberError } = await supabase
        .from('members')
        .select('id')
        .eq('email', userEmail)
        .maybeSingle();

      if (memberError) {
        console.error('Error fetching member data:', memberError);
        throw new Error('Gagal mengambil data member. Silakan coba lagi.');
      }

      if (!memberData) {
        throw new Error('Data member tidak ditemukan. Silakan login ulang.');
      }

      const memberId = memberData.id;

      // Get current KFP balance from kfp_summary using user_id
      const { data: currentSummary, error: fetchError } = await supabase
        .from('kfp_summary')
        .select('total_kfp_points, user_id')
        .eq('user_id', memberId)
        .maybeSingle();

      if (fetchError) {
        console.error('Error fetching KFP summary:', fetchError);
        throw new Error('Gagal mengambil data KFP. Silakan coba lagi.');
      }

      if (!currentSummary) {
        throw new Error('Data KFP tidak ditemukan. Silakan hubungi admin.');
      }

      const currentPoints = currentSummary.total_kfp_points || 0;
      if (points > currentPoints) {
        setError(`KFP tidak mencukupi. Anda memiliki ${currentPoints.toFixed(2)} KFP`);
        setLoading(false);
        return;
      }

      // Deduct KFP points first
      const newTotal = currentPoints - points;

      const { error: updateError } = await supabase
        .from('kfp_summary')
        .update({
          total_kfp_points: newTotal,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', memberId);

      if (updateError) {
        console.error('Error updating KFP summary:', updateError);
        throw new Error('Gagal memotong KFP. Silakan coba lagi.');
      }

      // Insert payout request (convert UUID to string for user_id)
      const { data: insertData, error: insertError } = await supabase
        .from('payout_requests')
        .insert({
          user_id: String(memberId),
          user_email: userEmail,
          kfp_points: points,
          account_id: accountId.trim(),
          is_under_partner: isUnderPartner,
          account_type: accountType,
          email: exnessEmail.trim(),
          investor_password: investorPassword.trim(),
          server: server.trim(),
          kfp_live_price: kfpLivePrice,
          status: 'Pending',
        })
        .select()
        .single();

      if (insertError) {
        console.error('Error inserting payout request:', insertError);

        // Rollback KFP deduction using user_id
        const { error: rollbackError } = await supabase
          .from('kfp_summary')
          .update({
            total_kfp_points: currentPoints,
            updated_at: new Date().toISOString()
          })
          .eq('user_id', memberId);

        if (rollbackError) {
          console.error('Rollback error:', rollbackError);
        }

        throw new Error('Gagal membuat permintaan payout. Silakan coba lagi.');
      }

      console.log('Payout request created successfully:', insertData);
      setSuccess(true);

      setTimeout(() => {
        onSuccess();
        onClose();
        resetForm();
      }, 2000);
    } catch (err: any) {
      console.error('Error submitting payout request:', err);
      const errorMessage = err.message || 'Gagal mengirim permintaan payout. Silakan coba lagi.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setAccountId('');
    setIsUnderPartner(true);
    setAccountType('Standard');
    setExnessEmail('');
    setInvestorPassword('');
    setServer('');
    setKfpPoints('');
    setError('');
    setSuccess(false);
  };

  const calculatePayout = () => {
    const points = parseFloat(kfpPoints) || 0;
    const multiplier = isUnderPartner ? 1 : 0.6;
    return (points * kfpLivePrice * multiplier).toFixed(2);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/10 rounded-lg">
              <DollarSign className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Request Payout</h2>
              <p className="text-sm text-white/60 mt-1">
                Available KFP: <span className="font-bold text-white">{currentKFP.toFixed(2)}</span>
                {' '}| Live Price: <span className="font-bold text-green-400">{kfpLivePrice} AUC</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/60 hover:text-white transition-colors p-2 hover:bg-white/10 rounded-lg"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          {success ? (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="p-4 bg-green-500/20 rounded-full mb-4">
                <CheckCircle className="w-16 h-16 text-green-400" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">Request Submitted!</h3>
              <p className="text-white/70 text-center">
                Your payout request has been submitted. We will process it within 48 hours.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {error && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 backdrop-blur-sm">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                    <p className="text-red-300">{error}</p>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">
                  ID Akun <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  value={accountId}
                  onChange={(e) => setAccountId(e.target.value)}
                  placeholder="Enter your Exness Account ID"
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-blue-500/50 backdrop-blur-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Under Our Partner <span className="text-red-400">*</span>
                </label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      checked={isUnderPartner === true}
                      onChange={() => setIsUnderPartner(true)}
                      className="w-4 h-4 text-blue-600"
                    />
                    <span className="text-white">Yes (100% KFP Value)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      checked={isUnderPartner === false}
                      onChange={() => setIsUnderPartner(false)}
                      className="w-4 h-4 text-blue-600"
                    />
                    <span className="text-white">No (60% KFP Value)</span>
                  </label>
                </div>
                {!isUnderPartner && (
                  <p className="text-yellow-400 text-xs mt-2">
                    ⚠️ If your account is not under our IB partner, you will only receive 60% of KFP value
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Type <span className="text-red-400">*</span>
                </label>
                <select
                  value={accountType}
                  onChange={(e) => setAccountType(e.target.value)}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 backdrop-blur-sm"
                >
                  {accountTypes.map((type) => (
                    <option key={type} value={type} className="bg-slate-800">
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Email <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                  <input
                    type="email"
                    value={exnessEmail}
                    onChange={(e) => setExnessEmail(e.target.value)}
                    placeholder="Your Exness account email"
                    className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-blue-500/50 backdrop-blur-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Investor Password <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                  <input
                    type="text"
                    value={investorPassword}
                    onChange={(e) => setInvestorPassword(e.target.value)}
                    placeholder="Enter investor password"
                    className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-blue-500/50 backdrop-blur-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Server <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <Server className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                  <input
                    type="text"
                    value={server}
                    onChange={(e) => setServer(e.target.value)}
                    placeholder="e.g., Exness-MT5Real, Exness-MT5Real2"
                    className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-blue-500/50 backdrop-blur-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Jumlah KFP <span className="text-red-400">*</span>
                </label>
                <input
                  type="number"
                  value={kfpPoints}
                  onChange={(e) => setKfpPoints(e.target.value)}
                  placeholder="Minimum 1000 KFP"
                  min="1000"
                  max={currentKFP}
                  step="0.01"
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-blue-500/50 backdrop-blur-sm"
                />
                <p className="text-xs text-white/50 mt-1">Minimum payout: 1000 KFP</p>
                {kfpPoints && parseFloat(kfpPoints) > 0 && (
                  <p className="text-sm text-green-400 mt-2">
                    Estimated Payout: <span className="font-bold">${calculatePayout()} AUC</span>
                    {!isUnderPartner && <span className="text-yellow-400"> (60% of KFP value)</span>}
                  </p>
                )}
              </div>

              <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 backdrop-blur-sm">
                <div className="flex items-start gap-3">
                  <Info className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-blue-300 space-y-2">
                    <p className="font-bold text-blue-200">PENTING - HARAP DIBACA:</p>
                    <ul className="space-y-1 list-disc list-inside">
                      <li className="text-yellow-300 font-semibold">Minimum payout: 1000 KFP</li>
                      <li>Pastikan ID Akun sudah di bawah IB kami</li>
                      <li>Jika tidak di bawah IB kami, hanya dapat 60% dari KFP Anda</li>
                      <li>1 KFP = {kfpLivePrice} AUC (Live Price)</li>
                      <li>Payout dikirim ke Akun Exness dalam 1x48 jam</li>
                      <li className="text-red-300 font-semibold">Jika ID dan Email tidak sesuai, KFP akan hangus 100%</li>
                      <li className="text-yellow-300">Perhatikan baik-baik saat pengisian format!</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {!success && (
          <div className="flex items-center justify-between gap-3 p-6 border-t border-white/10">
            <button
              onClick={onClose}
              disabled={loading}
              className="px-6 py-3 bg-white/5 hover:bg-white/10 text-white rounded-xl transition-colors disabled:opacity-50 backdrop-blur-sm border border-white/10"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="px-6 py-3 bg-blue-600/80 hover:bg-blue-600 text-white rounded-xl font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed backdrop-blur-sm"
            >
              {loading ? 'Submitting...' : 'Submit Request'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default RequestPayoutModal;
