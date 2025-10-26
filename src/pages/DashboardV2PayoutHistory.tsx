import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { DollarSign, Clock, CheckCircle, XCircle, AlertCircle, ArrowLeft, CreditCard, Server, Mail, Key, User, Calendar, Link as LinkIcon, Image } from 'lucide-react';
import '../styles/dashboardv2.css';

interface PayoutRequest {
  id: string;
  kfp_points: number;
  account_id: string;
  is_under_partner: boolean;
  account_type: string;
  email: string;
  investor_password: string;
  server: string;
  kfp_live_price: number;
  status: 'Pending' | 'Approved' | 'Rejected';
  admin_notes: string | null;
  rejection_reason: string | null;
  proof_image: string | null;
  processed_by: string | null;
  processed_at: string | null;
  created_at: string;
}

const DashboardV2PayoutHistory: React.FC = () => {
  const navigate = useNavigate();
  const [requests, setRequests] = useState<PayoutRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<PayoutRequest | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  useEffect(() => {
    loadPayoutHistory();
  }, []);

  const loadPayoutHistory = async () => {
    try {
      setIsLoading(true);

      // Get user email from localStorage (only for authentication, not data storage)
      // All history data is stored permanently in Supabase database
      const userEmail = localStorage.getItem('userEmail');
      if (!userEmail) {
        navigate('/');
        return;
      }

      // Fetch all payout requests from database (permanent storage)
      // Data will NEVER be lost even if browser cache is cleared or app is uninstalled
      const { data, error } = await supabase
        .from('payout_requests')
        .select('*')
        .eq('user_email', userEmail)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setRequests(data || []);
    } catch (error) {
      console.error('Error loading payout history:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'Pending':
        return {
          label: 'Menunggu',
          icon: Clock,
          color: 'text-yellow-600',
          bgColor: 'bg-yellow-50',
          borderColor: 'border-yellow-200',
        };
      case 'Approved':
        return {
          label: 'Disetujui',
          icon: CheckCircle,
          color: 'text-green-600',
          bgColor: 'bg-green-50',
          borderColor: 'border-green-200',
        };
      case 'Rejected':
        return {
          label: 'Ditolak',
          icon: XCircle,
          color: 'text-red-600',
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
        };
      default:
        return {
          label: status,
          icon: AlertCircle,
          color: 'text-slate-600',
          bgColor: 'bg-slate-50',
          borderColor: 'border-slate-200',
        };
    }
  };

  const calculatePayout = (request: PayoutRequest) => {
    const multiplier = request.is_under_partner ? 1 : 0.6;
    return (request.kfp_points * request.kfp_live_price * multiplier).toFixed(2);
  };

  const handleViewDetails = (request: PayoutRequest) => {
    setSelectedRequest(request);
    setShowDetailModal(true);
  };

  return (
    <div className="dashboardv2-bg min-h-screen">
      <div className="dashboardv2-container">
        <div className="space-y-4 sm:space-y-6 v2-animate-fade">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/dashboard-v2/kfp')}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-slate-700" />
            </button>
            <div>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-slate-800">
                Riwayat Payout
              </h1>
              <p className="text-sm sm:text-base text-slate-600 mt-1">
                Track status permintaan payout Anda
              </p>
            </div>
          </div>

          {isLoading ? (
            <div className="v2-glass-card flex items-center justify-center py-12">
              <div className="animate-spin w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full"></div>
            </div>
          ) : requests.length === 0 ? (
            <div className="v2-glass-card text-center py-12">
              <DollarSign className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-800 mb-2">
                Belum Ada Riwayat
              </h3>
              <p className="text-slate-600">
                Anda belum pernah melakukan permintaan payout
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
                              Payout {request.kfp_points.toFixed(2)} KFP
                            </h3>
                            <p className="text-sm text-slate-600">
                              ${calculatePayout(request)} AUC • Exness ID: {request.account_id}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2 ml-11">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${statusInfo.bgColor} ${statusInfo.color} ${statusInfo.borderColor}`}>
                            {statusInfo.label}
                          </span>

                          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-600 border border-blue-200">
                            {request.account_type}
                          </span>

                          <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                            request.is_under_partner
                              ? 'bg-green-50 text-green-600 border-green-200'
                              : 'bg-orange-50 text-orange-600 border-orange-200'
                          }`}>
                            {request.is_under_partner ? 'IB Partner (100%)' : 'Non-IB (60%)'}
                          </span>
                        </div>
                      </div>

                      <div className="text-right w-full sm:w-auto">
                        <p className="text-xs text-slate-500">
                          {new Date(request.created_at).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </p>
                        <p className="text-xs text-slate-400">
                          {new Date(request.created_at).toLocaleTimeString('id-ID', {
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
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-transparent to-purple-500/10 pointer-events-none" />

            <div className="relative">
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6">
                <h2 className="text-xl font-bold">Detail Permintaan Payout</h2>
                <p className="text-sm text-blue-100 mt-1">Request ID: {selectedRequest.id.slice(0, 13)}...</p>
              </div>

              <div className="p-6 overflow-y-auto max-h-[calc(90vh-180px)]">
                <div className="space-y-6">
                  {/* Informasi Payout */}
                  <div>
                    <h3 className="font-semibold text-slate-800 mb-3">Informasi Payout</h3>
                    <div className="bg-slate-50 rounded-xl p-4 space-y-3">
                      <div>
                        <p className="text-xs text-slate-500">KFP Points</p>
                        <p className="font-semibold text-purple-600 text-lg">{selectedRequest.kfp_points.toFixed(2)} KFP</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Total Payout (AUC)</p>
                        <p className="font-bold text-green-600 text-xl">${calculatePayout(selectedRequest)} AUC</p>
                        {!selectedRequest.is_under_partner && (
                          <p className="text-xs text-orange-600 mt-1">60% dari nilai KFP (Non-IB Partner)</p>
                        )}
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">KFP Live Price</p>
                        <p className="font-medium text-slate-800">${selectedRequest.kfp_live_price.toFixed(2)}</p>
                      </div>
                    </div>
                  </div>

                  {/* Status */}
                  <div>
                    <h3 className="font-semibold text-slate-800 mb-3">Status Permintaan</h3>
                    <div className="space-y-3">
                      {['Pending', 'Approved'].map((status) => {
                        const statusInfo = getStatusInfo(status);
                        const StatusIcon = statusInfo.icon;
                        const isActive = selectedRequest.status === status;
                        const isPassed = selectedRequest.status === 'Approved' && status === 'Pending';
                        const isRejected = selectedRequest.status === 'Rejected';

                        return (
                          <div
                            key={status}
                            className={`flex items-center gap-3 p-3 rounded-lg border ${
                              isActive
                                ? `${statusInfo.bgColor} ${statusInfo.borderColor}`
                                : isPassed
                                ? 'bg-green-50 border-green-200'
                                : 'bg-slate-50 border-slate-200'
                            } ${isRejected && status !== 'Pending' ? 'opacity-50' : ''}`}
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

                      {selectedRequest.status === 'Rejected' && (
                        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                          <div className="flex items-start gap-3">
                            <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                            <div className="flex-1">
                              <p className="font-semibold text-red-800">Permintaan Ditolak</p>
                              {selectedRequest.rejection_reason && (
                                <div className="mt-2">
                                  <p className="text-sm font-semibold text-red-700">Alasan Penolakan:</p>
                                  <p className="text-sm text-slate-700 mt-1">{selectedRequest.rejection_reason}</p>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Informasi Akun Exness */}
                  <div>
                    <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
                      <User className="w-4 h-4 text-blue-600" />
                      Informasi Akun Exness
                    </h3>
                    <div className="bg-slate-50 rounded-xl p-4 space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <p className="text-xs text-slate-500 flex items-center gap-1">
                            <CreditCard className="w-3 h-3" />
                            Account ID
                          </p>
                          <p className="font-mono text-sm text-slate-800 font-medium">{selectedRequest.account_id}</p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-500">Account Type</p>
                          <p className="text-sm text-slate-800 font-medium">{selectedRequest.account_type}</p>
                        </div>
                      </div>

                      <div>
                        <p className="text-xs text-slate-500 flex items-center gap-1">
                          <Mail className="w-3 h-3" />
                          Email Exness
                        </p>
                        <p className="text-sm text-slate-800 break-all">{selectedRequest.email}</p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-500 flex items-center gap-1">
                          <Server className="w-3 h-3" />
                          Trading Server
                        </p>
                        <p className="font-mono text-sm text-slate-800">{selectedRequest.server}</p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-500 flex items-center gap-1">
                          <Key className="w-3 h-3" />
                          Investor Password
                        </p>
                        <p className="font-mono text-sm text-slate-800 bg-slate-100 rounded px-2 py-1">{selectedRequest.investor_password}</p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-500">Status IB Partner</p>
                        <span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold border mt-1 ${
                          selectedRequest.is_under_partner
                            ? 'bg-green-50 text-green-600 border-green-200'
                            : 'bg-orange-50 text-orange-600 border-orange-200'
                        }`}>
                          {selectedRequest.is_under_partner ? '✓ Ya - Dapat 100% KFP' : '✗ Tidak - Dapat 60% KFP'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Bukti Pengiriman */}
                  {selectedRequest.status === 'Approved' && selectedRequest.proof_image && (
                    <div>
                      <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
                        <Image className="w-4 h-4 text-green-600" />
                        Bukti Pengiriman Payout
                      </h3>
                      <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                        <p className="text-sm text-slate-600 mb-3">Payout Anda telah dikirim! Lihat bukti transfer di bawah:</p>
                        <a
                          href={selectedRequest.proof_image}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold rounded-lg transition-colors"
                        >
                          <LinkIcon className="w-4 h-4" />
                          Lihat Bukti Pengiriman
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Catatan Admin */}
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

                  {/* Timeline */}
                  <div>
                    <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-purple-600" />
                      Timeline
                    </h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-600">Tanggal Permintaan</span>
                        <span className="font-medium text-slate-800">
                          {new Date(selectedRequest.created_at).toLocaleString('id-ID')}
                        </span>
                      </div>
                      {selectedRequest.processed_at && (
                        <>
                          <div className="flex justify-between">
                            <span className="text-slate-600">Tanggal Diproses</span>
                            <span className="font-medium text-slate-800">
                              {new Date(selectedRequest.processed_at).toLocaleString('id-ID')}
                            </span>
                          </div>
                          {selectedRequest.processed_by && (
                            <div className="flex justify-between">
                              <span className="text-slate-600">Diproses Oleh</span>
                              <span className="font-medium text-slate-800">{selectedRequest.processed_by}</span>
                            </div>
                          )}
                        </>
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

export default DashboardV2PayoutHistory;
