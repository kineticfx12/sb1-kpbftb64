import React, { useState, useEffect } from 'react';
import { Gift, Check, X, Eye, Clock, CheckCircle, XCircle, Link as LinkIcon, Image as ImageIcon, MessageSquare, User, Calendar, Award } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface ClaimRequest {
  id: string;
  user_id: string;
  reward_id: string;
  points_used: number;
  proof_image_url: string;
  proof_link: string;
  additional_info: string;
  status: string;
  admin_notes: string;
  rejection_reason: string;
  created_at: string;
  updated_at: string;
  processed_at: string;
  processed_by: string;
  members: {
    email: string;
    full_name: string;
  };
  rewards_catalog: {
    title: string;
    description: string;
    category: string;
  };
}

const AdminClaimRequests: React.FC = () => {
  const [claims, setClaims] = useState<ClaimRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [selectedClaim, setSelectedClaim] = useState<ClaimRequest | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [adminNotes, setAdminNotes] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [processing, setProcessing] = useState(false);
  const [kfpToSend, setKfpToSend] = useState<number>(0);

  useEffect(() => {
    loadClaims();
  }, [filter]);

  const loadClaims = async () => {
    try {
      setLoading(true);
      let query = supabase
        .from('claim_rewards')
        .select(`
          *,
          members (email, full_name),
          rewards_catalog (title, description, category)
        `)
        .order('created_at', { ascending: false });

      if (filter !== 'all') {
        query = query.eq('status', filter.charAt(0).toUpperCase() + filter.slice(1));
      }

      const { data, error } = await query;

      if (error) throw error;
      setClaims(data || []);
    } catch (error) {
      console.error('Error loading claims:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (claim: ClaimRequest) => {
    setSelectedClaim(claim);
    setAdminNotes(claim.admin_notes || '');
    setRejectionReason(claim.rejection_reason || '');
    setKfpToSend(0);
    setShowDetailModal(true);
  };

  const handleApprove = async () => {
    if (!selectedClaim) return;

    if (kfpToSend <= 0) {
      alert('Please enter valid KFP points to send (must be greater than 0)');
      return;
    }

    setProcessing(true);
    try {
      const adminEmail = localStorage.getItem('userEmail') || 'admin';

      // 1. Update claim status to Approved
      const { error: updateError } = await supabase
        .from('claim_rewards')
        .update({
          status: 'Approved',
          admin_notes: adminNotes,
          processed_at: new Date().toISOString(),
          processed_by: adminEmail,
          updated_at: new Date().toISOString(),
        })
        .eq('id', selectedClaim.id);

      if (updateError) throw updateError;

      // 2. Add KFP points to user's account
      const { data: kfpSummary, error: kfpError } = await supabase
        .from('kfp_summary')
        .select('total_kfp_points')
        .eq('user_id', selectedClaim.user_id)
        .maybeSingle();

      if (kfpError) throw kfpError;

      const currentPoints = kfpSummary?.total_kfp_points || 0;
      const newTotal = currentPoints + kfpToSend;

      const { error: addKfpError } = await supabase
        .from('kfp_summary')
        .update({
          total_kfp_points: newTotal,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', selectedClaim.user_id);

      if (addKfpError) throw addKfpError;

      // 3. Update existing redeem_requests record (created when member claimed)
      const claimAccountId = `CLAIM-${selectedClaim.id.substring(0, 8)}`;

      // Find the existing redeem request
      const { data: existingRedeem, error: findError } = await supabase
        .from('redeem_requests')
        .select('id')
        .eq('account_id', claimAccountId)
        .eq('user_id', selectedClaim.user_id)
        .maybeSingle();

      if (findError) {
        console.error('Error finding redeem request:', findError);
      }

      if (existingRedeem) {
        // Update existing record
        const { error: updateRedeemError } = await supabase
          .from('redeem_requests')
          .update({
            server_name: `KFP Sent: ${kfpToSend}`,
            status: 'completed',
            admin_notes: `${adminNotes || ''}\n\nClaim Reward - Sent ${kfpToSend} KFP by Admin`,
            processed_at: new Date().toISOString(),
            rejection_reason: null,
            refund_percentage: 0,
            refund_amount: 0,
            is_refunded: false,
          })
          .eq('id', existingRedeem.id);

        if (updateRedeemError) {
          console.error('Error updating redeem request:', updateRedeemError);
          throw new Error('Failed to update redeem history. Please try again.');
        }
      } else {
        // Fallback: Create new record if not found (shouldn't happen normally)
        const { error: insertRedeemError } = await supabase
          .from('redeem_requests')
          .insert({
            user_id: selectedClaim.user_id,
            reward_id: selectedClaim.reward_id,
            points_spent: selectedClaim.points_used,
            account_id: claimAccountId,
            account_email: selectedClaim.members?.email || selectedClaim.user_email || 'N/A',
            account_type: 'Claim Reward',
            investor_id: 'N/A',
            investor_password: 'N/A',
            server_name: `KFP Sent: ${kfpToSend}`,
            invoice_id: `CLAIM-${Date.now()}`,
            status: 'completed',
            admin_notes: `${adminNotes || ''}\n\nClaim Reward - Sent ${kfpToSend} KFP by Admin`,
            requested_at: new Date(selectedClaim.created_at).toISOString(),
            processed_at: new Date().toISOString(),
            created_at: new Date().toISOString(),
            rejection_reason: null,
            refund_percentage: 0,
            refund_amount: 0,
            is_refunded: false,
            proof_link: selectedClaim.proof_link || null,
          });

        if (insertRedeemError) {
          console.error('Error creating redeem request:', insertRedeemError);
          throw new Error('Failed to create redeem history. Please try again.');
        }
      }

      alert(`Claim approved successfully! ${kfpToSend} KFP points have been sent to the user and recorded in Redeem History.`);
      setShowDetailModal(false);
      setKfpToSend(0);
      loadClaims();
    } catch (error) {
      console.error('Error approving claim:', error);
      alert('Failed to approve claim. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!selectedClaim) return;
    if (!rejectionReason.trim()) {
      alert('Please provide a rejection reason');
      return;
    }

    setProcessing(true);
    try {
      const adminEmail = localStorage.getItem('userEmail') || 'admin';

      // 1. Update claim status
      const { error: updateError } = await supabase
        .from('claim_rewards')
        .update({
          status: 'Rejected',
          rejection_reason: rejectionReason,
          admin_notes: adminNotes,
          processed_at: new Date().toISOString(),
          processed_by: adminEmail,
          updated_at: new Date().toISOString(),
        })
        .eq('id', selectedClaim.id);

      if (updateError) throw updateError;

      // 2. Refund KFP points
      const { error: refundError } = await supabase.rpc('refund_kfp_points', {
        p_user_id: selectedClaim.user_id,
        p_points: selectedClaim.points_used,
      });

      if (refundError) {
        console.error('Error refunding points:', refundError);
      }

      // 3. Update redeem_requests status to Rejected
      const claimAccountId = `CLAIM-${selectedClaim.id.substring(0, 8)}`;
      const { error: updateRedeemError } = await supabase
        .from('redeem_requests')
        .update({
          status: 'rejected',
          rejection_reason: rejectionReason,
          admin_notes: adminNotes,
          processed_at: new Date().toISOString(),
          is_refunded: true,
          refund_amount: selectedClaim.points_used,
          refund_percentage: 100,
        })
        .eq('account_id', claimAccountId)
        .eq('user_id', selectedClaim.user_id);

      if (updateRedeemError) {
        console.error('Error updating redeem request:', updateRedeemError);
      }

      alert('Claim rejected and points refunded!');
      setShowDetailModal(false);
      loadClaims();
    } catch (error) {
      console.error('Error rejecting claim:', error);
      alert('Failed to reject claim');
    } finally {
      setProcessing(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      Pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      Approved: 'bg-green-500/20 text-green-400 border-green-500/30',
      Rejected: 'bg-red-500/20 text-red-400 border-red-500/30',
      Completed: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    };
    return styles[status as keyof typeof styles] || styles.Pending;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Pending':
        return <Clock className="w-4 h-4" />;
      case 'Approved':
        return <CheckCircle className="w-4 h-4" />;
      case 'Rejected':
        return <XCircle className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white mb-2">Claim Requests</h2>
          <p className="text-slate-400">Manage member reward claim requests</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilter('pending')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'pending'
                ? 'bg-yellow-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
            }`}
          >
            Pending
          </button>
          <button
            onClick={() => setFilter('approved')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'approved'
                ? 'bg-green-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
            }`}
          >
            Approved
          </button>
          <button
            onClick={() => setFilter('rejected')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'rejected'
                ? 'bg-red-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
            }`}
          >
            Rejected
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin w-12 h-12 border-4 border-slate-700 border-t-blue-500 rounded-full" />
        </div>
      ) : claims.length === 0 ? (
        <div className="bg-slate-800/50 rounded-xl p-12 text-center">
          <Gift className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400 text-lg">No claim requests found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {claims.map((claim) => (
            <div
              key={claim.id}
              className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-6 hover:bg-slate-800 transition-colors"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 space-y-3">
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-lg">
                      <Award className="w-6 h-6 text-blue-400" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-white mb-1">
                        {claim.rewards_catalog.title}
                      </h3>
                      <p className="text-sm text-slate-400 mb-2">
                        {claim.rewards_catalog.description}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 text-sm">
                        <div className="flex items-center gap-1.5 text-slate-400">
                          <User className="w-4 h-4" />
                          <span>{claim.members.email}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-blue-400">
                          <Gift className="w-4 h-4" />
                          <span className="font-medium">{claim.points_used} KFP</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-slate-400">
                          <Calendar className="w-4 h-4" />
                          <span>{new Date(claim.created_at).toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`px-3 py-1.5 rounded-lg border text-sm font-medium flex items-center gap-1.5 ${getStatusBadge(
                      claim.status
                    )}`}
                  >
                    {getStatusIcon(claim.status)}
                    {claim.status}
                  </span>
                  <button
                    onClick={() => handleViewDetails(claim)}
                    className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                  >
                    <Eye className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showDetailModal && selectedClaim && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-700/50 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-slate-700/50">
              <div className="flex items-center gap-3">
                <Gift className="w-6 h-6 text-blue-400" />
                <h2 className="text-2xl font-bold text-white">Claim Request Details</h2>
              </div>
              <button
                onClick={() => setShowDetailModal(false)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)] space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="text-sm text-slate-400 mb-1 block">Reward</label>
                    <p className="text-lg font-bold text-white">
                      {selectedClaim.rewards_catalog.title}
                    </p>
                    <p className="text-sm text-slate-400 mt-1">
                      {selectedClaim.rewards_catalog.category}
                    </p>
                  </div>

                  <div>
                    <label className="text-sm text-slate-400 mb-1 block">Member</label>
                    <p className="text-white">{selectedClaim.members.email}</p>
                    {selectedClaim.members.username && (
                      <p className="text-sm text-slate-400">@{selectedClaim.members.username}</p>
                    )}
                  </div>

                  <div>
                    <label className="text-sm text-slate-400 mb-1 block">KFP Points Used</label>
                    <p className="text-2xl font-bold text-blue-400">
                      {selectedClaim.points_used} pts
                    </p>
                  </div>

                  <div>
                    <label className="text-sm text-slate-400 mb-1 block">Status</label>
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-sm font-medium ${getStatusBadge(
                        selectedClaim.status
                      )}`}
                    >
                      {getStatusIcon(selectedClaim.status)}
                      {selectedClaim.status}
                    </span>
                  </div>

                  <div>
                    <label className="text-sm text-slate-400 mb-1 block">Submitted</label>
                    <p className="text-white">
                      {new Date(selectedClaim.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-sm text-slate-400 mb-2 flex items-center gap-2 block">
                      <ImageIcon className="w-4 h-4" />
                      Proof Image
                    </label>
                    {selectedClaim.proof_image_url ? (
                      <div className="block">
                        <img
                          src={selectedClaim.proof_image_url}
                          alt="Proof"
                          className="w-full h-48 object-contain rounded-lg border border-slate-700 bg-slate-800 cursor-pointer hover:border-blue-500 transition-colors"
                          onClick={() => {
                            const win = window.open();
                            if (win) {
                              win.document.write(`<img src="${selectedClaim.proof_image_url}" style="max-width:100%;height:auto;" />`);
                            }
                          }}
                        />
                        <p className="text-xs text-slate-500 mt-2">Click image to view in full size</p>
                      </div>
                    ) : (
                      <div className="w-full h-48 bg-slate-800 rounded-lg flex items-center justify-center">
                        <ImageIcon className="w-12 h-12 text-slate-600" />
                      </div>
                    )}
                  </div>

                  {selectedClaim.proof_link && (
                    <div>
                      <label className="text-sm text-slate-400 mb-2 flex items-center gap-2 block">
                        <LinkIcon className="w-4 h-4" />
                        Proof Link
                      </label>
                      <a
                        href={selectedClaim.proof_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-400 hover:text-blue-300 underline break-all"
                      >
                        {selectedClaim.proof_link}
                      </a>
                    </div>
                  )}

                  {selectedClaim.additional_info && (
                    <div>
                      <label className="text-sm text-slate-400 mb-2 flex items-center gap-2 block">
                        <MessageSquare className="w-4 h-4" />
                        Additional Info
                      </label>
                      <p className="text-white bg-slate-800 rounded-lg p-3">
                        {selectedClaim.additional_info}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {selectedClaim.status === 'Pending' && (
                <div className="space-y-4 pt-4 border-t border-slate-700/50">
                  <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
                    <label className="text-sm text-blue-400 font-medium mb-2 block flex items-center gap-2">
                      <Gift className="w-4 h-4" />
                      KFP Points to Send (Manual Input)
                    </label>
                    <input
                      type="number"
                      value={kfpToSend}
                      onChange={(e) => setKfpToSend(Number(e.target.value))}
                      placeholder="Enter KFP amount to send..."
                      min="0"
                      step="0.01"
                      className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <p className="text-xs text-slate-400 mt-2">
                      Member spent {selectedClaim.points_used} KFP. You can send any amount of KFP as reward.
                    </p>
                  </div>

                  <div>
                    <label className="text-sm text-slate-400 mb-2 block">Admin Notes</label>
                    <textarea
                      value={adminNotes}
                      onChange={(e) => setAdminNotes(e.target.value)}
                      placeholder="Add notes about this claim..."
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
                      rows={2}
                      className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500 resize-none"
                    />
                  </div>
                </div>
              )}

              {selectedClaim.admin_notes && selectedClaim.status !== 'Pending' && (
                <div className="pt-4 border-t border-slate-700/50">
                  <label className="text-sm text-slate-400 mb-2 block">Admin Notes</label>
                  <p className="text-white bg-slate-800 rounded-lg p-3">
                    {selectedClaim.admin_notes}
                  </p>
                </div>
              )}

              {selectedClaim.rejection_reason && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
                  <label className="text-sm text-red-400 font-medium mb-2 block">
                    Rejection Reason
                  </label>
                  <p className="text-white">{selectedClaim.rejection_reason}</p>
                </div>
              )}

              {selectedClaim.processed_at && (
                <div className="text-sm text-slate-400">
                  Processed by {selectedClaim.processed_by} on{' '}
                  {new Date(selectedClaim.processed_at).toLocaleString()}
                </div>
              )}
            </div>

            {selectedClaim.status === 'Pending' && (
              <div className="flex items-center justify-between gap-3 p-6 border-t border-slate-700/50">
                <button
                  onClick={() => setShowDetailModal(false)}
                  disabled={processing}
                  className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <div className="flex items-center gap-3">
                  <button
                    onClick={handleReject}
                    disabled={processing}
                    className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center gap-2"
                  >
                    <XCircle className="w-5 h-5" />
                    {processing ? 'Processing...' : 'Reject & Refund'}
                  </button>
                  <button
                    onClick={handleApprove}
                    disabled={processing}
                    className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center gap-2"
                  >
                    <CheckCircle className="w-5 h-5" />
                    {processing ? 'Processing...' : 'Approve Claim'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminClaimRequests;
