import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Package, CheckCircle, XCircle, Clock, Eye, User, Mail, Server, Key, Hash, Calendar } from 'lucide-react';

interface RedeemRequest {
  id: string;
  user_id: string;
  reward_id: string;
  points_spent: number;
  account_id: string;
  account_email: string;
  account_type: string;
  investor_id: string;
  investor_password: string;
  server_name: string;
  invoice_id: string;
  status: string;
  admin_notes: string | null;
  proof_link: string | null;
  requested_at: string;
  processed_at: string | null;
  rejection_reason: string | null;
  refund_amount: number;
  refund_percentage: number;
  is_refunded: boolean;
  member_email?: string;
  reward_name?: string;
}

const AdminRedeemRequests: React.FC = () => {
  const [requests, setRequests] = useState<RedeemRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<RedeemRequest | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [adminNotes, setAdminNotes] = useState('');
  const [proofLink, setProofLink] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [rejectionReason, setRejectionReason] = useState<string>('other');

  useEffect(() => {
    loadRequests();
  }, [filterStatus]);

  const loadRequests = async () => {
    try {
      setIsLoading(true);

      let query = supabase
        .from('redeem_requests')
        .select(`
          *,
          member_email:members(email),
          reward_info:rewards_catalog(title)
        `)
        .order('requested_at', { ascending: false });

      if (filterStatus !== 'all') {
        query = query.eq('status', filterStatus);
      }

      const { data, error } = await query;

      if (error) throw error;

      const formattedData = data?.map((item: any) => ({
        ...item,
        member_email: item.member_email?.email || 'N/A',
        reward_name: item.reward_info?.title || 'N/A',
      })) || [];

      setRequests(formattedData);
    } catch (error) {
      console.error('Error loading redeem requests:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewDetails = (request: RedeemRequest) => {
    setSelectedRequest(request);
    setAdminNotes(request.admin_notes || '');
    setProofLink(request.proof_link || '');
    setRejectionReason('other');
    setShowDetailModal(true);
  };

  const handleUpdateStatus = async (requestId: string, newStatus: string) => {
    console.log('Updating status:', { requestId, newStatus, rejectionReason, adminNotes });

    try {
      setIsUpdating(true);

      if (newStatus === 'rejected') {
        console.log('Processing rejection...');
        const { data, error } = await supabase
          .rpc('process_rejection_and_refund', {
            p_request_id: requestId,
            p_rejection_reason: rejectionReason,
            p_admin_notes: adminNotes
          });

        console.log('Rejection result:', { data, error });

        if (error) {
          console.error('RPC error:', error);
          throw error;
        }

        const result = data as { success: boolean; refund_amount?: number; refund_percentage?: number; error?: string };

        if (!result.success) {
          throw new Error(result.error || 'Failed to process rejection');
        }

        alert(`Request rejected successfully!\nRefunded: ${result.refund_amount} KFP (${result.refund_percentage}%)`);
      } else {
        console.log('Updating status to:', newStatus);
        const updateData: any = {
          status: newStatus,
          admin_notes: adminNotes,
        };

        if (proofLink.trim()) {
          updateData.proof_link = proofLink.trim();
        }

        if (newStatus === 'approved' || newStatus === 'completed') {
          updateData.processed_at = new Date().toISOString();
        }

        console.log('Update data:', updateData);

        const { error } = await supabase
          .from('redeem_requests')
          .update(updateData)
          .eq('id', requestId);

        if (error) {
          console.error('Update error:', error);
          throw error;
        }

        alert(`Request ${newStatus} successfully!`);
      }

      console.log('Update successful, reloading...');
      setShowDetailModal(false);
      setSelectedRequest(null);
      await loadRequests();
    } catch (error) {
      console.error('Error updating request:', error);
      alert('Failed to update request: ' + (error as Error).message);
    } finally {
      setIsUpdating(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-700 border-yellow-300';
      case 'processing': return 'bg-blue-100 text-blue-700 border-blue-300';
      case 'approved': return 'bg-green-100 text-green-700 border-green-300';
      case 'rejected': return 'bg-red-100 text-red-700 border-red-300';
      case 'completed': return 'bg-purple-100 text-purple-700 border-purple-300';
      default: return 'bg-slate-100 text-slate-700 border-slate-300';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Redeem Requests</h1>
          <p className="text-slate-600 mt-1">Manage member reward redemption requests</p>
        </div>

        <div className="flex gap-2">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-slate-300 rounded-lg bg-white text-slate-700 focus:ring-2 focus:ring-purple-500"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full"></div>
        </div>
      ) : requests.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center">
          <Package className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-800 mb-2">No Requests Found</h3>
          <p className="text-slate-600">No redemption requests to display</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Invoice ID</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Member</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Reward</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Points</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Requested</th>
                  <th className="px-6 py-3 text-center text-xs font-semibold text-slate-600 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {requests.map((request) => (
                  <tr key={request.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Hash className="w-4 h-4 text-slate-400" />
                        <span className="font-mono text-sm font-semibold text-slate-800">{request.invoice_id}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-slate-400" />
                        <span className="text-sm text-slate-700">{request.member_email}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-slate-700">{request.reward_name}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-semibold text-purple-600">{request.points_spent}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(request.status)}`}>
                        {request.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-slate-600">
                        {new Date(request.requested_at).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button
                        onClick={() => handleViewDetails(request)}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors text-sm font-medium"
                      >
                        <Eye className="w-4 h-4" />
                        Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showDetailModal && selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowDetailModal(false)}
          />

          <div className="relative bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden z-10">
            <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white p-6">
              <h2 className="text-xl font-bold">Request Details</h2>
              <p className="text-sm text-purple-100 mt-1">{selectedRequest.invoice_id}</p>
            </div>

            <div className="p-6 overflow-y-auto max-h-[calc(90vh-180px)]">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="space-y-4">
                  <h3 className="font-semibold text-slate-800 mb-3">Member Information</h3>

                  <div className="flex items-start gap-3">
                    <Mail className="w-5 h-5 text-slate-400 mt-0.5" />
                    <div>
                      <p className="text-xs text-slate-500">Member Email</p>
                      <p className="text-sm font-medium text-slate-800">{selectedRequest.member_email}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Package className="w-5 h-5 text-slate-400 mt-0.5" />
                    <div>
                      <p className="text-xs text-slate-500">Reward</p>
                      <p className="text-sm font-medium text-slate-800">{selectedRequest.reward_name}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Calendar className="w-5 h-5 text-slate-400 mt-0.5" />
                    <div>
                      <p className="text-xs text-slate-500">Requested At</p>
                      <p className="text-sm font-medium text-slate-800">
                        {new Date(selectedRequest.requested_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-semibold text-slate-800 mb-3">MT5 Account Details</h3>

                  <div className="bg-slate-50 rounded-lg p-4 space-y-3 text-sm">
                    <div>
                      <p className="text-xs text-slate-500">Account ID</p>
                      <p className="font-mono font-medium text-slate-800">{selectedRequest.account_id}</p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">Account Email</p>
                      <p className="font-medium text-slate-800">{selectedRequest.account_email}</p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">Account Type</p>
                      <p className="font-medium text-slate-800 capitalize">{selectedRequest.account_type}</p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">Investor ID</p>
                      <p className="font-mono font-medium text-slate-800">{selectedRequest.investor_id}</p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">Investor Password</p>
                      <p className="font-mono font-medium text-slate-800">{selectedRequest.investor_password}</p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">Server</p>
                      <p className="font-medium text-slate-800">{selectedRequest.server_name}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mb-6 space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Rejection Reason (for reject action)
                  </label>
                  <select
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent text-slate-800"
                  >
                    <option value="other">Alasan Lain - 100% Refund</option>
                    <option value="gambling">Gambling/Over Trading - 80% Refund</option>
                    <option value="fraud">Penipuan/Fraud - 10% Refund</option>
                  </select>
                  <div className="mt-2 p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-slate-700">
                    <p className="font-semibold mb-1">Refund Policy:</p>
                    <ul className="space-y-1">
                      <li>• <strong>Alasan Lain:</strong> 100% KFP dikembalikan</li>
                      <li>• <strong>Gambling:</strong> 80% KFP dikembalikan (penalty 20%)</li>
                      <li>• <strong>Fraud:</strong> 10% KFP dikembalikan (penalty 90%)</li>
                    </ul>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Admin Notes
                  </label>
                  <textarea
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    placeholder="Add verification notes or comments..."
                    rows={4}
                    className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Proof Link (Optional)
                  </label>
                  <input
                    type="url"
                    value={proofLink}
                    onChange={(e) => setProofLink(e.target.value)}
                    placeholder="https://example.com/screenshot.png (Optional - Bukti screenshot pengiriman)"
                    className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent text-slate-800"
                  />
                  <p className="mt-2 text-xs text-slate-500">
                    Link ke screenshot atau bukti bahwa reward sudah dikirim (opsional)
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 relative z-10">
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleUpdateStatus(selectedRequest.id, 'processing');
                  }}
                  disabled={isUpdating}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  <Clock className="w-4 h-4" />
                  Mark as Processing
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleUpdateStatus(selectedRequest.id, 'approved');
                  }}
                  disabled={isUpdating}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  <CheckCircle className="w-4 h-4" />
                  Approve
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleUpdateStatus(selectedRequest.id, 'rejected');
                  }}
                  disabled={isUpdating}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  <XCircle className="w-4 h-4" />
                  Reject
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleUpdateStatus(selectedRequest.id, 'completed');
                  }}
                  disabled={isUpdating}
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  <Package className="w-4 h-4" />
                  Mark as Completed
                </button>
              </div>
            </div>

            <div className="border-t border-slate-200 p-4 flex justify-end">
              <button
                onClick={() => setShowDetailModal(false)}
                className="px-6 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminRedeemRequests;
