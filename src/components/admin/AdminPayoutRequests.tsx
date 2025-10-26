import React, { useState, useEffect } from 'react';
import { X, Eye, Check, XCircle, Search, DollarSign, Calendar, User, Server, Key, Mail, Link as LinkIcon, Trash2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface PayoutRequest {
  id: string;
  user_id: string;
  user_email: string;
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
  updated_at: string;
}

const AdminPayoutRequests: React.FC = () => {
  const [requests, setRequests] = useState<PayoutRequest[]>([]);
  const [filteredRequests, setFilteredRequests] = useState<PayoutRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<PayoutRequest | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [proofLink, setProofLink] = useState('');
  const [processing, setProcessing] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [requestToDelete, setRequestToDelete] = useState<PayoutRequest | null>(null);

  useEffect(() => {
    loadRequests();
  }, []);

  useEffect(() => {
    filterRequests();
  }, [requests, statusFilter, searchQuery]);

  const loadRequests = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('payout_requests')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setRequests(data || []);
    } catch (error) {
      console.error('Error loading payout requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterRequests = () => {
    let filtered = requests;

    if (statusFilter !== 'All') {
      filtered = filtered.filter((req) => req.status === statusFilter);
    }

    if (searchQuery) {
      filtered = filtered.filter(
        (req) =>
          req.user_email.toLowerCase().includes(searchQuery.toLowerCase()) ||
          req.account_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
          req.email.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredRequests(filtered);
  };

  const handleViewDetail = (request: PayoutRequest) => {
    setSelectedRequest(request);
    setAdminNotes(request.admin_notes || '');
    setRejectionReason(request.rejection_reason || '');
    setProofLink(request.proof_image || '');
    setShowDetailModal(true);
  };

  const handleApprove = async () => {
    if (!selectedRequest) return;

    if (!proofLink.trim()) {
      alert('Mohon masukkan link bukti pengiriman payout');
      return;
    }

    setProcessing(true);
    try {
      const adminEmail = localStorage.getItem('userEmail');

      const { error } = await supabase
        .from('payout_requests')
        .update({
          status: 'Approved',
          admin_notes: adminNotes || null,
          proof_image: proofLink.trim(),
          processed_by: adminEmail,
          processed_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', selectedRequest.id);

      if (error) throw error;

      await loadRequests();
      setShowDetailModal(false);
      setSelectedRequest(null);
      setProofLink('');
      alert('Payout request approved successfully!');
    } catch (error) {
      console.error('Error approving request:', error);
      alert('Failed to approve request');
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!selectedRequest) return;

    if (!rejectionReason.trim()) {
      alert('Please provide a rejection reason');
      return;
    }

    setProcessing(true);
    try {
      const adminEmail = localStorage.getItem('userEmail');

      const { data: member, error: memberError } = await supabase
        .from('members')
        .select('id')
        .eq('email', selectedRequest.user_email)
        .maybeSingle();

      if (memberError || !member) {
        console.error('Error fetching member:', memberError);
        throw new Error('Failed to find member');
      }

      const { data: currentSummary, error: fetchError } = await supabase
        .from('kfp_summary')
        .select('total_kfp_points')
        .eq('user_id', member.id)
        .maybeSingle();

      if (fetchError) {
        console.error('Error fetching KFP summary:', fetchError);
        throw new Error('Failed to fetch user KFP summary');
      }

      const currentPoints = currentSummary?.total_kfp_points || 0;
      const refundedPoints = currentPoints + Math.floor(selectedRequest.kfp_points);

      const { error: refundError } = await supabase
        .from('kfp_summary')
        .update({
          total_kfp_points: refundedPoints,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', member.id);

      if (refundError) {
        console.error('Error refunding KFP points:', refundError);
        throw new Error('Failed to refund KFP points');
      }

      const { error: updateError } = await supabase
        .from('payout_requests')
        .update({
          status: 'Rejected',
          rejection_reason: rejectionReason,
          admin_notes: adminNotes || null,
          processed_by: adminEmail,
          processed_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', selectedRequest.id);

      if (updateError) {
        console.error('Error updating payout request:', updateError);

        const { error: rollbackError } = await supabase
          .from('kfp_summary')
          .update({
            total_kfp_points: currentPoints,
            updated_at: new Date().toISOString()
          })
          .eq('user_id', member.id);

        if (rollbackError) console.error('Rollback error:', rollbackError);
        throw new Error('Failed to reject payout request');
      }

      await loadRequests();
      setShowDetailModal(false);
      setSelectedRequest(null);
      setRejectionReason('');
      setAdminNotes('');
      alert('Request rejected and KFP points have been refunded to the member');
    } catch (error: any) {
      console.error('Error rejecting request:', error);
      const errorMessage = error?.message || 'Failed to reject request. Please check console for details.';
      alert(errorMessage);
    } finally {
      setProcessing(false);
    }
  };

  const handleDeleteRequest = async () => {
    if (!requestToDelete) return;

    setProcessing(true);
    try {
      // Delete permanently from database
      const { error } = await supabase
        .from('payout_requests')
        .delete()
        .eq('id', requestToDelete.id);

      if (error) throw error;

      await loadRequests();
      setShowDeleteConfirm(false);
      setRequestToDelete(null);
      alert('Payout request deleted successfully! Data has been permanently removed from database.');
    } catch (error) {
      console.error('Error deleting request:', error);
      alert('Failed to delete request. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  const confirmDelete = (request: PayoutRequest) => {
    setRequestToDelete(request);
    setShowDeleteConfirm(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Pending':
        return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30';
      case 'Approved':
        return 'bg-green-500/20 text-green-300 border-green-500/30';
      case 'Rejected':
        return 'bg-red-500/20 text-red-300 border-red-500/30';
      default:
        return 'bg-slate-500/20 text-slate-300 border-slate-500/30';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white mb-1">Payout Requests</h2>
          <p className="text-slate-400">Manage member payout requests</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
          <input
            type="text"
            placeholder="Search by email or name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="All">All Status</option>
          <option value="Pending">Pending</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin w-8 h-8 border-4 border-slate-600 border-t-blue-500 rounded-full"></div>
        </div>
      ) : filteredRequests.length === 0 ? (
        <div className="text-center py-12 bg-slate-800/50 rounded-xl border border-slate-700">
          <DollarSign className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400">No payout requests found</p>
        </div>
      ) : (
        <div className="bg-slate-800/50 rounded-xl border border-slate-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-900/50 border-b border-slate-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase">User</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase">Exness ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase">KFP Points</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700">
                {filteredRequests.map((request) => (
                  <tr key={request.id} className="hover:bg-slate-700/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="text-sm text-white">{request.user_email}</div>
                      <div className="text-xs text-slate-400">{request.email}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-white font-mono">{request.account_id}</div>
                      <div className="text-xs text-slate-400">{request.account_type}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-bold text-blue-400">{request.kfp_points.toFixed(2)}</div>
                      <div className="text-xs text-slate-400">${(request.kfp_points * request.kfp_live_price * (request.is_under_partner ? 1 : 0.6)).toFixed(2)} AUC</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(request.status)}`}>
                        {request.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-slate-400">
                        {new Date(request.created_at).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleViewDetail(request)}
                          className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            confirmDelete(request);
                          }}
                          className="p-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
                          title="Delete Request"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showDetailModal && selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-slate-900 rounded-xl border border-slate-700 max-w-3xl w-full max-h-[90vh] overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between p-6 border-b border-slate-700 bg-slate-800/50">
              <h3 className="text-xl font-bold text-white">Payout Request Details</h3>
              <button
                onClick={() => setShowDetailModal(false)}
                className="p-2 hover:bg-slate-700 rounded-lg transition-colors text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)] space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="text-sm text-slate-400 mb-2 flex items-center gap-2 block">
                    <User className="w-4 h-4" />
                    User Email
                  </label>
                  <p className="text-white font-medium">{selectedRequest.user_email}</p>
                </div>

                <div>
                  <label className="text-sm text-slate-400 mb-2 flex items-center gap-2 block">
                    <DollarSign className="w-4 h-4" />
                    KFP Points
                  </label>
                  <p className="text-white font-bold text-xl text-blue-400">
                    {selectedRequest.kfp_points.toFixed(2)}
                  </p>
                  <p className="text-sm text-slate-400 mt-1">
                    Payout: ${(selectedRequest.kfp_points * selectedRequest.kfp_live_price * (selectedRequest.is_under_partner ? 1 : 0.6)).toFixed(2)} AUC
                  </p>
                </div>

                <div>
                  <label className="text-sm text-slate-400 mb-2 block">Exness Account ID</label>
                  <p className="text-white font-mono bg-slate-800 rounded-lg p-2">{selectedRequest.account_id}</p>
                </div>

                <div>
                  <label className="text-sm text-slate-400 mb-2 block">Account Type</label>
                  <p className="text-white">{selectedRequest.account_type}</p>
                </div>

                <div>
                  <label className="text-sm text-slate-400 mb-2 flex items-center gap-2 block">
                    <Mail className="w-4 h-4" />
                    Exness Email
                  </label>
                  <p className="text-white">{selectedRequest.email}</p>
                </div>

                <div>
                  <label className="text-sm text-slate-400 mb-2 flex items-center gap-2 block">
                    <Server className="w-4 h-4" />
                    Server
                  </label>
                  <p className="text-white font-mono">{selectedRequest.server}</p>
                </div>

                <div>
                  <label className="text-sm text-slate-400 mb-2 flex items-center gap-2 block">
                    <Key className="w-4 h-4" />
                    Investor Password
                  </label>
                  <p className="text-white font-mono bg-slate-800 rounded-lg p-2">{selectedRequest.investor_password}</p>
                </div>

                <div>
                  <label className="text-sm text-slate-400 mb-2 block">Under Our Partner</label>
                  <span className={`inline-flex px-3 py-1 text-sm font-medium rounded-full ${
                    selectedRequest.is_under_partner
                      ? 'bg-green-500/20 text-green-300'
                      : 'bg-yellow-500/20 text-yellow-300'
                  }`}>
                    {selectedRequest.is_under_partner ? 'Yes (100%)' : 'No (60%)'}
                  </span>
                </div>

                <div>
                  <label className="text-sm text-slate-400 mb-2 flex items-center gap-2 block">
                    <Calendar className="w-4 h-4" />
                    Request Date
                  </label>
                  <p className="text-white">
                    {new Date(selectedRequest.created_at).toLocaleString()}
                  </p>
                </div>

                <div>
                  <label className="text-sm text-slate-400 mb-2 block">KFP Live Price</label>
                  <p className="text-white font-bold">{selectedRequest.kfp_live_price} AUC</p>
                </div>
              </div>

              {selectedRequest.status === 'Pending' && (
                <div className="space-y-4 pt-4 border-t border-slate-700/50">
                  <div>
                    <label className="text-sm text-slate-400 mb-2 flex items-center gap-2">
                      <LinkIcon className="w-4 h-4" />
                      Link Bukti Pengiriman <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="url"
                      value={proofLink}
                      onChange={(e) => setProofLink(e.target.value)}
                      placeholder="https://example.com/proof-image.jpg or Google Drive link"
                      className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                    <p className="text-xs text-slate-500 mt-1">Masukkan link gambar bukti transfer atau link Google Drive</p>
                  </div>

                  <div>
                    <label className="text-sm text-slate-400 mb-2 block">Admin Notes</label>
                    <textarea
                      value={adminNotes}
                      onChange={(e) => setAdminNotes(e.target.value)}
                      placeholder="Add notes about this payout..."
                      rows={3}
                      className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    />
                  </div>

                  <div>
                    <label className="text-sm text-slate-400 mb-2 block">
                      Rejection Reason (if rejecting)
                    </label>
                    <textarea
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      placeholder="Enter reason for rejection..."
                      rows={3}
                      className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500 resize-none"
                    />
                  </div>
                </div>
              )}

              {selectedRequest.status !== 'Pending' && (
                <div className="pt-4 border-t border-slate-700/50">
                  <div className="bg-slate-800 rounded-lg p-4 space-y-2">
                    <p className="text-sm text-slate-400">
                      Status: <span className={`font-bold ${selectedRequest.status === 'Approved' ? 'text-green-400' : 'text-red-400'}`}>
                        {selectedRequest.status}
                      </span>
                    </p>
                    {selectedRequest.processed_by && (
                      <p className="text-sm text-slate-400">
                        Processed by: <span className="text-white">{selectedRequest.processed_by}</span>
                      </p>
                    )}
                    {selectedRequest.processed_at && (
                      <p className="text-sm text-slate-400">
                        Processed at: <span className="text-white">
                          {new Date(selectedRequest.processed_at).toLocaleString()}
                        </span>
                      </p>
                    )}
                    {selectedRequest.admin_notes && (
                      <p className="text-sm text-slate-400">
                        Admin Notes: <span className="text-white">{selectedRequest.admin_notes}</span>
                      </p>
                    )}
                    {selectedRequest.rejection_reason && (
                      <p className="text-sm text-slate-400">
                        Rejection Reason: <span className="text-red-400">{selectedRequest.rejection_reason}</span>
                      </p>
                    )}
                    {selectedRequest.proof_image && (
                      <div className="mt-3">
                        <p className="text-sm text-slate-400 mb-2">Bukti Pengiriman:</p>
                        <a
                          href={selectedRequest.proof_image}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg transition-colors"
                        >
                          <LinkIcon className="w-4 h-4" />
                          Lihat Bukti Pengiriman
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {selectedRequest.status === 'Pending' && (
              <div className="flex items-center gap-3 p-6 border-t border-slate-700 bg-slate-800/50">
                <button
                  onClick={() => setShowDetailModal(false)}
                  disabled={processing}
                  className="px-6 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleReject}
                  disabled={processing}
                  className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors disabled:opacity-50 flex items-center gap-2"
                >
                  <XCircle className="w-4 h-4" />
                  {processing ? 'Rejecting...' : 'Reject'}
                </button>
                <button
                  onClick={handleApprove}
                  disabled={processing}
                  className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors disabled:opacity-50 flex items-center gap-2 ml-auto"
                >
                  <Check className="w-4 h-4" />
                  {processing ? 'Approving...' : 'Approve'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && requestToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-slate-900 rounded-xl border border-slate-700 max-w-md w-full shadow-2xl">
            <div className="flex items-center justify-between p-6 border-b border-slate-700 bg-red-900/20">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <Trash2 className="w-5 h-5 text-red-400" />
                Konfirmasi Hapus
              </h3>
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="p-2 hover:bg-slate-700 rounded-lg transition-colors text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6">
              <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 mb-4">
                <p className="text-red-300 font-semibold mb-2">PERINGATAN!</p>
                <p className="text-slate-300 text-sm">
                  Anda akan menghapus payout request ini secara PERMANEN dari database:
                </p>
              </div>

              <div className="space-y-2 bg-slate-800 rounded-lg p-4 mb-4">
                <div className="flex justify-between">
                  <span className="text-slate-400 text-sm">Member:</span>
                  <span className="text-white text-sm font-medium">{requestToDelete.user_email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 text-sm">KFP Points:</span>
                  <span className="text-white text-sm font-medium">{requestToDelete.kfp_points.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 text-sm">Status:</span>
                  <span className={`text-sm font-medium ${
                    requestToDelete.status === 'Approved' ? 'text-green-400' :
                    requestToDelete.status === 'Rejected' ? 'text-red-400' :
                    'text-yellow-400'
                  }`}>
                    {requestToDelete.status}
                  </span>
                </div>
              </div>

              <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4">
                <p className="text-yellow-300 text-sm">
                  <strong>Catatan:</strong> Data akan dihapus 100% dari database termasuk dari halaman Payout Proof.
                  Tindakan ini TIDAK BISA dibatalkan!
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-6 border-t border-slate-700 bg-slate-800/50">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                disabled={processing}
                className="flex-1 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors disabled:opacity-50"
              >
                Batal
              </button>
              <button
                onClick={handleDeleteRequest}
                disabled={processing}
                className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center gap-2 font-semibold"
              >
                <Trash2 className="w-4 h-4" />
                {processing ? 'Menghapus...' : 'Ya, Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPayoutRequests;
