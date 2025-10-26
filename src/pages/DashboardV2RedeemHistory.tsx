import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Package, Clock, CheckCircle, XCircle, AlertCircle, ArrowLeft, RefreshCw, ExternalLink, Image } from 'lucide-react';
import '../styles/dashboardv2.css';

interface RedeemRequest {
  id: string;
  invoice_id: string;
  reward_name: string;
  points_spent: number;
  status: string;
  rejection_reason: string | null;
  refund_amount: number;
  refund_percentage: number;
  is_refunded: boolean;
  requested_at: string;
  processed_at: string | null;
  admin_notes: string | null;
  proof_link: string | null;
}

const DashboardV2RedeemHistory: React.FC = () => {
  const [requests, setRequests] = useState<RedeemRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<RedeemRequest | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    try {
      setIsLoading(true);

      const userEmail = localStorage.getItem('userEmail');
      if (!userEmail) return;

      const { data: member } = await supabase
        .from('members')
        .select('id')
        .eq('email', userEmail)
        .single();

      if (!member) return;

      const { data, error } = await supabase
        .from('redeem_requests')
        .select(`
          *,
          reward_info:rewards_catalog(title)
        `)
        .eq('user_id', member.id)
        .order('requested_at', { ascending: false });

      if (error) throw error;

      const formattedData = data?.map((item: any) => ({
        ...item,
        reward_name: item.reward_info?.title || 'Unknown Reward',
      })) || [];

      setRequests(formattedData);
    } catch (error) {
      console.error('Error loading redeem history:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusInfo = (status: string) => {
    const normalizedStatus = status?.toLowerCase() || '';

    switch (normalizedStatus) {
      case 'pending':
        return {
          label: 'Menunggu',
          icon: Clock,
          color: 'text-yellow-600',
          bgColor: 'bg-yellow-50',
          borderColor: 'border-yellow-200',
        };
      case 'processing':
        return {
          label: 'Dalam Proses',
          icon: RefreshCw,
          color: 'text-blue-600',
          bgColor: 'bg-blue-50',
          borderColor: 'border-blue-200',
        };
      case 'approved':
        return {
          label: 'Disetujui',
          icon: CheckCircle,
          color: 'text-green-600',
          bgColor: 'bg-green-50',
          borderColor: 'border-green-200',
        };
      case 'rejected':
        return {
          label: 'Ditolak',
          icon: XCircle,
          color: 'text-red-600',
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
        };
      case 'completed':
        return {
          label: 'Terkirim',
          icon: Package,
          color: 'text-purple-600',
          bgColor: 'bg-purple-50',
          borderColor: 'border-purple-200',
        };
      default:
        return {
          label: status || 'Unknown',
          icon: AlertCircle,
          color: 'text-slate-600',
          bgColor: 'bg-slate-50',
          borderColor: 'border-slate-200',
        };
    }
  };

  const getRejectionReasonText = (reason: string | null) => {
    if (!reason) return null;

    switch (reason) {
      case 'fraud':
        return {
          label: 'Penipuan/Fraud',
          description: 'Data trading tidak sesuai dengan history MT5',
          refund: '10% dikembalikan (penalty)',
          color: 'text-red-600',
        };
      case 'gambling':
        return {
          label: 'Gambling/Over Trading',
          description: 'Pola trading tidak sesuai dengan risk management',
          refund: '80% dikembalikan (penalty)',
          color: 'text-orange-600',
        };
      case 'other':
        return {
          label: 'Alasan Lain',
          description: 'Lihat catatan admin untuk detail',
          refund: '100% dikembalikan',
          color: 'text-slate-600',
        };
      default:
        return {
          label: 'Manual Review',
          description: 'Ditinjau secara manual',
          refund: 'Lihat detail refund',
          color: 'text-slate-600',
        };
    }
  };

  const handleViewDetails = (request: RedeemRequest) => {
    setSelectedRequest(request);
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
            <div>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-slate-800">
                Riwayat Redeem
              </h1>
              <p className="text-sm sm:text-base text-slate-600 mt-1">
                Track status permintaan redeem reward Anda
              </p>
            </div>
          </div>

          {isLoading ? (
            <div className="v2-glass-card flex items-center justify-center py-12">
              <div className="animate-spin w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full"></div>
            </div>
          ) : requests.length === 0 ? (
            <div className="v2-glass-card text-center py-12">
              <Package className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-800 mb-2">
                Belum Ada Riwayat
              </h3>
              <p className="text-slate-600">
                Anda belum pernah melakukan redeem reward
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {requests.map((request) => {
                const statusInfo = getStatusInfo(request.status);
                const StatusIcon = statusInfo.icon;

                return (
                  <div
                    key={request.id}
                    className="v2-glass-card hover:shadow-lg transition-all cursor-pointer"
                    onClick={() => handleViewDetails(request)}
                  >
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <div className="flex-1 w-full sm:w-auto">
                        <div className="flex items-start gap-3 mb-2">
                          <div className={`p-2 rounded-lg ${statusInfo.bgColor}`}>
                            <StatusIcon className={`w-5 h-5 ${statusInfo.color}`} />
                          </div>
                          <div className="flex-1">
                            <h3 className="font-semibold text-slate-800">
                              {request.reward_name}
                            </h3>
                            <p className="text-sm text-slate-600">
                              Invoice: {request.invoice_id}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2 ml-11">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${statusInfo.bgColor} ${statusInfo.color} ${statusInfo.borderColor}`}>
                            {statusInfo.label}
                          </span>

                          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-purple-50 text-purple-600 border border-purple-200">
                            {request.points_spent} KFP
                          </span>

                          {request.status === 'rejected' && request.is_refunded && (
                            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-50 text-green-600 border border-green-200">
                              Refund: {request.refund_amount} KFP ({request.refund_percentage}%)
                            </span>
                          )}

                          {request.proof_link && (
                            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center gap-1">
                              <Image className="w-3 h-3" />
                              Ada Bukti
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="text-right w-full sm:w-auto">
                        <p className="text-xs text-slate-500">
                          {new Date(request.requested_at).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </p>
                        <p className="text-xs text-slate-400">
                          {new Date(request.requested_at).toLocaleTimeString('id-ID', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {showDetailModal && selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowDetailModal(false)}
          />

          <div className="relative bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden border border-white/20 animate-slideUp">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 via-transparent to-blue-500/10 pointer-events-none" />

            <div className="relative">
              <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white p-6">
                <h2 className="text-xl font-bold">Detail Permintaan</h2>
                <p className="text-sm text-purple-100 mt-1">{selectedRequest.invoice_id}</p>
              </div>

              <div className="p-6 overflow-y-auto max-h-[calc(90vh-180px)]">
                <div className="space-y-6">
                  <div>
                    <h3 className="font-semibold text-slate-800 mb-3">Informasi Reward</h3>
                    <div className="bg-slate-50 rounded-xl p-4 space-y-3">
                      <div>
                        <p className="text-xs text-slate-500">Nama Reward</p>
                        <p className="font-medium text-slate-800">{selectedRequest.reward_name}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Points yang Digunakan</p>
                        <p className="font-semibold text-purple-600">{selectedRequest.points_spent} KFP</p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold text-slate-800 mb-3">Status Tracking</h3>
                    <div className="space-y-3">
                      {['pending', 'processing', 'approved', 'completed'].map((status, index) => {
                        const statusInfo = getStatusInfo(status);
                        const StatusIcon = statusInfo.icon;
                        const isActive = selectedRequest.status === status;
                        const isPassed = ['approved', 'completed'].includes(selectedRequest.status) &&
                                        ['pending', 'processing'].includes(status);
                        const isRejected = selectedRequest.status === 'rejected';

                        return (
                          <div
                            key={status}
                            className={`flex items-center gap-3 p-3 rounded-lg border ${
                              isActive
                                ? `${statusInfo.bgColor} ${statusInfo.borderColor}`
                                : isPassed
                                ? 'bg-green-50 border-green-200'
                                : 'bg-slate-50 border-slate-200'
                            } ${isRejected && index > 0 ? 'opacity-50' : ''}`}
                          >
                            <div
                              className={`p-2 rounded-full ${
                                isActive || isPassed ? statusInfo.bgColor : 'bg-slate-200'
                              }`}
                            >
                              <StatusIcon
                                className={`w-4 h-4 ${
                                  isActive || isPassed ? statusInfo.color : 'text-slate-400'
                                }`}
                              />
                            </div>
                            <div className="flex-1">
                              <p
                                className={`text-sm font-semibold ${
                                  isActive ? statusInfo.color : 'text-slate-600'
                                }`}
                              >
                                {statusInfo.label}
                              </p>
                            </div>
                            {(isActive || isPassed) && (
                              <CheckCircle className="w-5 h-5 text-green-600" />
                            )}
                          </div>
                        );
                      })}

                      {selectedRequest.status === 'rejected' && (
                        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                          <div className="flex items-start gap-3">
                            <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                            <div className="flex-1">
                              <p className="font-semibold text-red-800">Permintaan Ditolak</p>
                              {selectedRequest.rejection_reason && (
                                <>
                                  {(() => {
                                    const reasonInfo = getRejectionReasonText(selectedRequest.rejection_reason);
                                    return reasonInfo ? (
                                      <div className="mt-2 space-y-1">
                                        <p className={`text-sm font-semibold ${reasonInfo.color}`}>
                                          {reasonInfo.label}
                                        </p>
                                        <p className="text-sm text-slate-600">{reasonInfo.description}</p>
                                        <p className="text-sm font-medium text-slate-700 mt-2">
                                          {reasonInfo.refund}
                                        </p>
                                        {selectedRequest.is_refunded && (
                                          <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                                            <p className="text-sm font-semibold text-green-700">
                                              ✓ Refund Berhasil: {selectedRequest.refund_amount} KFP
                                            </p>
                                          </div>
                                        )}
                                      </div>
                                    ) : null;
                                  })()}
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {selectedRequest.admin_notes && (
                    <div>
                      <h3 className="font-semibold text-slate-800 mb-3">Catatan Admin</h3>
                      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                        <p className="text-sm text-slate-700 whitespace-pre-wrap">
                          {selectedRequest.admin_notes}
                        </p>
                      </div>
                    </div>
                  )}

                  {selectedRequest.proof_link && (
                    <div>
                      <h3 className="font-semibold text-slate-800 mb-3">Bukti Pengiriman</h3>
                      <div className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 rounded-xl p-4 space-y-3">
                        <div className="flex items-start gap-2">
                          <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                          <div className="flex-1">
                            <p className="text-sm font-semibold text-green-800 mb-1">
                              Reward Sudah Dikirim!
                            </p>
                            <p className="text-xs text-slate-600">
                              Admin telah melampirkan bukti pengiriman reward Anda
                            </p>
                          </div>
                        </div>

                        {(selectedRequest.proof_link.match(/\.(jpg|jpeg|png|gif|webp)$/i) ||
                          selectedRequest.proof_link.includes('imgur.com') ||
                          selectedRequest.proof_link.includes('i.ibb.co') ||
                          selectedRequest.proof_link.includes('postimg.cc')) && (
                          <div className="rounded-lg overflow-hidden border border-green-300">
                            <img
                              src={selectedRequest.proof_link}
                              alt="Bukti Pengiriman"
                              className="w-full h-auto max-h-96 object-contain bg-white"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                              }}
                            />
                          </div>
                        )}

                        <a
                          href={selectedRequest.proof_link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg hover:from-green-700 hover:to-emerald-700 transition-all shadow-md hover:shadow-lg text-sm font-semibold"
                        >
                          <ExternalLink className="w-4 h-4" />
                          Buka Bukti di Tab Baru
                        </a>

                        <div className="pt-2 border-t border-green-200">
                          <p className="text-xs text-slate-500 font-mono break-all">
                            {selectedRequest.proof_link}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  <div>
                    <h3 className="font-semibold text-slate-800 mb-3">Timeline</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-600">Tanggal Permintaan</span>
                        <span className="font-medium text-slate-800">
                          {new Date(selectedRequest.requested_at).toLocaleString('id-ID')}
                        </span>
                      </div>
                      {selectedRequest.processed_at && (
                        <div className="flex justify-between">
                          <span className="text-slate-600">Tanggal Diproses</span>
                          <span className="font-medium text-slate-800">
                            {new Date(selectedRequest.processed_at).toLocaleString('id-ID')}
                          </span>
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

export default DashboardV2RedeemHistory;
