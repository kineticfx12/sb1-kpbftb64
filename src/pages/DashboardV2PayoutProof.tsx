import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { DollarSign, CheckCircle, ArrowLeft, Calendar, User, TrendingUp, ExternalLink, Image as ImageIcon, CreditCard, Server } from 'lucide-react';
import '../styles/dashboardv2.css';

interface PayoutProof {
  id: string;
  user_email: string;
  kfp_points: number;
  account_id: string;
  account_type: string;
  email: string;
  server: string;
  kfp_live_price: number;
  is_under_partner: boolean;
  proof_image: string | null;
  admin_notes: string | null;
  processed_by: string | null;
  processed_at: string;
  created_at: string;
}

const DashboardV2PayoutProof: React.FC = () => {
  const [payouts, setPayouts] = useState<PayoutProof[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPayout, setSelectedPayout] = useState<PayoutProof | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [stats, setStats] = useState({
    totalPayouts: 0,
    totalKFPPaid: 0,
    totalAUCPaid: 0,
    thisMonth: 0,
  });

  useEffect(() => {
    loadPayouts();

    // Real-time subscription for live updates
    const channel = supabase
      .channel('payout-proof-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'payout_requests',
          filter: 'status=eq.Approved',
        },
        () => {
          loadPayouts();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const loadPayouts = async () => {
    try {
      setIsLoading(true);

      // Fetch ALL approved payout requests from database (permanent storage)
      // Data will NEVER be lost even if browser cache is cleared or app is uninstalled
      // Only Approved payouts will be shown, Rejected payouts will NOT appear
      const { data, error } = await supabase
        .from('payout_requests')
        .select('*')
        .eq('status', 'Approved')
        .order('processed_at', { ascending: false });

      if (error) throw error;

      const formattedData: PayoutProof[] = data?.map((item: any) => ({
        id: item.id,
        user_email: maskEmail(item.user_email),
        kfp_points: item.kfp_points,
        account_id: item.account_id,
        account_type: item.account_type,
        email: item.email,
        server: item.server,
        kfp_live_price: item.kfp_live_price,
        is_under_partner: item.is_under_partner,
        proof_image: item.proof_image,
        admin_notes: item.admin_notes,
        processed_by: item.processed_by,
        processed_at: item.processed_at,
        created_at: item.created_at,
      })) || [];

      setPayouts(formattedData);

      // Calculate statistics
      const totalKFP = formattedData.reduce((sum, p) => sum + p.kfp_points, 0);
      const totalAUC = formattedData.reduce((sum, p) => {
        const multiplier = p.is_under_partner ? 1 : 0.6;
        return sum + (p.kfp_points * p.kfp_live_price * multiplier);
      }, 0);

      const thisMonth = formattedData.filter(p => {
        const date = new Date(p.processed_at);
        const now = new Date();
        return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
      }).length;

      setStats({
        totalPayouts: formattedData.length,
        totalKFPPaid: totalKFP,
        totalAUCPaid: totalAUC,
        thisMonth,
      });
    } catch (error) {
      console.error('Error loading payout proofs:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const maskEmail = (email: string): string => {
    const [username, domain] = email.split('@');
    if (username.length <= 3) {
      return `${username[0]}***@${domain}`;
    }
    const masked = username.substring(0, 2) + '***';
    return `${masked}@${domain}`;
  };

  const calculatePayout = (payout: PayoutProof): string => {
    const multiplier = payout.is_under_partner ? 1 : 0.6;
    return (payout.kfp_points * payout.kfp_live_price * multiplier).toFixed(2);
  };

  const handleViewDetails = (payout: PayoutProof) => {
    setSelectedPayout(payout);
    setShowDetailModal(true);
  };

  return (
    <div className="dashboardv2-bg min-h-screen">
      <div className="dashboardv2-container">
        <div className="space-y-4 sm:space-y-6 v2-animate-fade">
          <div className="flex items-center gap-4">
            <button
              onClick={() => window.history.back()}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-slate-700" />
            </button>
            <div className="flex-1">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl shadow-lg">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-slate-800">
                    Payout Proof
                  </h1>
                  <p className="text-sm sm:text-base text-slate-600 mt-1">
                    Transparansi pembayaran payout untuk semua member
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Statistics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="v2-glass-card">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg">
                  <DollarSign className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-xs text-slate-600">Total Payouts</p>
                  <p className="text-xl font-bold text-slate-800">{stats.totalPayouts}</p>
                </div>
              </div>
            </div>

            <div className="v2-glass-card">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg">
                  <TrendingUp className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-xs text-slate-600">Total KFP</p>
                  <p className="text-xl font-bold text-slate-800">{stats.totalKFPPaid.toFixed(2)}</p>
                </div>
              </div>
            </div>

            <div className="v2-glass-card">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg">
                  <DollarSign className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-xs text-slate-600">Total AUC Paid</p>
                  <p className="text-xl font-bold text-slate-800">${stats.totalAUCPaid.toFixed(2)}</p>
                </div>
              </div>
            </div>

            <div className="v2-glass-card">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg">
                  <Calendar className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-xs text-slate-600">Bulan Ini</p>
                  <p className="text-xl font-bold text-slate-800">{stats.thisMonth}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Payout List */}
          <div className="v2-glass-card">
            <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-200">
              <h2 className="text-lg font-bold text-slate-800">Riwayat Payout Approved</h2>
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span>Live Update</span>
              </div>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full"></div>
              </div>
            ) : payouts.length === 0 ? (
              <div className="text-center py-12">
                <DollarSign className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-slate-800 mb-2">
                  Belum Ada Payout
                </h3>
                <p className="text-slate-600">
                  Belum ada payout yang disetujui admin
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {payouts.map((payout) => (
                  <div
                    key={payout.id}
                    className="p-4 bg-white/50 rounded-xl border border-slate-200 hover:shadow-md transition-all cursor-pointer"
                    onClick={() => handleViewDetails(payout)}
                  >
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                      <div className="flex items-start gap-3 flex-1">
                        <div className="p-2 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg">
                          <CheckCircle className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-slate-800 mb-1">
                            Payout {payout.kfp_points.toFixed(2)} KFP
                          </h3>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                            <div className="flex items-center gap-1">
                              <User className="w-3 h-3" />
                              <span>{payout.user_email}</span>
                            </div>
                            <span className="text-slate-400">•</span>
                            <div className="flex items-center gap-1">
                              <CreditCard className="w-3 h-3" />
                              <span className="font-mono">{payout.account_id}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-50 text-green-600 border border-green-200">
                          Approved
                        </span>

                        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-600 border border-blue-200">
                          ${calculatePayout(payout)} AUC
                        </span>

                        <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                          payout.is_under_partner
                            ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
                            : 'bg-orange-50 text-orange-600 border-orange-200'
                        }`}>
                          {payout.is_under_partner ? 'IB 100%' : 'Non-IB 60%'}
                        </span>

                        {payout.proof_image && (
                          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-purple-50 text-purple-600 border border-purple-200 flex items-center gap-1">
                            <ImageIcon className="w-3 h-3" />
                            Bukti
                          </span>
                        )}

                        <span className="text-xs text-slate-500">
                          {new Date(payout.processed_at).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Detail Modal */}
      {showDetailModal && selectedPayout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowDetailModal(false)}
          />

          <div className="relative bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden border border-white/20 animate-slideUp">
            <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 via-transparent to-emerald-500/10 pointer-events-none" />

            <div className="relative">
              <div className="bg-gradient-to-r from-green-600 to-emerald-600 text-white p-6">
                <h2 className="text-xl font-bold">Detail Payout</h2>
                <p className="text-sm text-green-100 mt-1">Request ID: {selectedPayout.id.slice(0, 13)}...</p>
              </div>

              <div className="p-6 overflow-y-auto max-h-[calc(90vh-180px)]">
                <div className="space-y-6">
                  {/* Informasi Payout */}
                  <div>
                    <h3 className="font-semibold text-slate-800 mb-3">Informasi Payout</h3>
                    <div className="bg-slate-50 rounded-xl p-4 space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <p className="text-xs text-slate-500">Member</p>
                          <p className="font-medium text-slate-800">{selectedPayout.user_email}</p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-500">KFP Points</p>
                          <p className="font-semibold text-purple-600 text-lg">{selectedPayout.kfp_points.toFixed(2)} KFP</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <p className="text-xs text-slate-500">Total Payout (AUC)</p>
                          <p className="font-bold text-green-600 text-xl">${calculatePayout(selectedPayout)} AUC</p>
                          {!selectedPayout.is_under_partner && (
                            <p className="text-xs text-orange-600 mt-1">60% dari nilai KFP</p>
                          )}
                        </div>
                        <div>
                          <p className="text-xs text-slate-500">KFP Live Price</p>
                          <p className="font-medium text-slate-800">${selectedPayout.kfp_live_price.toFixed(2)}</p>
                        </div>
                      </div>

                      <div>
                        <p className="text-xs text-slate-500">Status IB Partner</p>
                        <span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold border mt-1 ${
                          selectedPayout.is_under_partner
                            ? 'bg-green-50 text-green-600 border-green-200'
                            : 'bg-orange-50 text-orange-600 border-orange-200'
                        }`}>
                          {selectedPayout.is_under_partner ? '✓ Ya - Dapat 100% KFP' : '✗ Tidak - Dapat 60% KFP'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Informasi Akun Exness */}
                  <div>
                    <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-blue-600" />
                      Informasi Akun Exness
                    </h3>
                    <div className="bg-slate-50 rounded-xl p-4 space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <p className="text-xs text-slate-500">Account ID</p>
                          <p className="font-mono text-sm text-slate-800 font-medium">{selectedPayout.account_id}</p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-500">Account Type</p>
                          <p className="text-sm text-slate-800 font-medium">{selectedPayout.account_type}</p>
                        </div>
                      </div>

                      <div>
                        <p className="text-xs text-slate-500">Email Exness</p>
                        <p className="text-sm text-slate-800 break-all">{selectedPayout.email}</p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-500 flex items-center gap-1">
                          <Server className="w-3 h-3" />
                          Trading Server
                        </p>
                        <p className="font-mono text-sm text-slate-800">{selectedPayout.server}</p>
                      </div>
                    </div>
                  </div>

                  {/* Bukti Pembayaran */}
                  {selectedPayout.proof_image && (
                    <div>
                      <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
                        <ImageIcon className="w-4 h-4 text-green-600" />
                        Bukti Pembayaran
                      </h3>
                      <div className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 rounded-xl p-4 space-y-3">
                        <div className="flex items-start gap-2">
                          <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                          <div className="flex-1">
                            <p className="text-sm font-semibold text-green-800 mb-1">
                              Payout Terverifikasi
                            </p>
                            <p className="text-xs text-slate-600">
                              Admin telah melampirkan bukti pembayaran
                            </p>
                          </div>
                        </div>

                        {(selectedPayout.proof_image.match(/\.(jpg|jpeg|png|gif|webp)$/i) ||
                          selectedPayout.proof_image.includes('imgur.com') ||
                          selectedPayout.proof_image.includes('i.ibb.co') ||
                          selectedPayout.proof_image.includes('postimg.cc')) && (
                          <div className="rounded-lg overflow-hidden border border-green-300">
                            <img
                              src={selectedPayout.proof_image}
                              alt="Bukti Pembayaran"
                              className="w-full h-auto max-h-96 object-contain bg-white"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                              }}
                            />
                          </div>
                        )}

                        <a
                          href={selectedPayout.proof_image}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg hover:from-green-700 hover:to-emerald-700 transition-all shadow-md hover:shadow-lg text-sm font-semibold"
                        >
                          <ExternalLink className="w-4 h-4" />
                          Buka Bukti di Tab Baru
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Catatan Admin */}
                  {selectedPayout.admin_notes && (
                    <div>
                      <h3 className="font-semibold text-slate-800 mb-3">Catatan Admin</h3>
                      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                        <p className="text-sm text-slate-700 whitespace-pre-wrap">
                          {selectedPayout.admin_notes}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Timeline */}
                  <div>
                    <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-purple-600" />
                      Timeline
                    </h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-600">Tanggal Request</span>
                        <span className="font-medium text-slate-800">
                          {new Date(selectedPayout.created_at).toLocaleString('id-ID')}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">Tanggal Approved</span>
                        <span className="font-medium text-slate-800">
                          {new Date(selectedPayout.processed_at).toLocaleString('id-ID')}
                        </span>
                      </div>
                      {selectedPayout.processed_by && (
                        <div className="flex justify-between">
                          <span className="text-slate-600">Approved By</span>
                          <span className="font-medium text-slate-800">{selectedPayout.processed_by}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-200 p-4 flex justify-end">
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="px-6 py-2 bg-slate-200 text-slate-700 rounded-xl hover:bg-slate-300 transition-colors font-semibold"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardV2PayoutProof;
