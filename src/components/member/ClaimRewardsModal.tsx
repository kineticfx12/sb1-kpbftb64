import React, { useState, useEffect } from 'react';
import { X, Upload, Link as LinkIcon, AlertCircle, CheckCircle, Gift } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface Reward {
  id: string;
  title: string;
  description: string;
  points_required: number;
  category: string;
  stock: number;
  image_url: string;
}

interface ClaimRewardsModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  userEmail: string;
  currentKFP: number;
  onSuccess: () => void;
  preSelectedReward?: Reward | null;
}

const ClaimRewardsModal: React.FC<ClaimRewardsModalProps> = ({
  isOpen,
  onClose,
  userId,
  userEmail,
  currentKFP,
  onSuccess,
  preSelectedReward = null,
}) => {
  const [selectedReward, setSelectedReward] = useState<Reward | null>(preSelectedReward);
  const [proofImage, setProofImage] = useState<File | null>(null);
  const [proofImageBase64, setProofImageBase64] = useState<string>('');
  const [proofImagePreview, setProofImagePreview] = useState<string>('');
  const [proofLink, setProofLink] = useState('');
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSelectedReward(preSelectedReward);
      setProofImage(null);
      setProofImageBase64('');
      setProofImagePreview('');
      setProofLink('');
      setAdditionalInfo('');
      setError('');
      setSuccess(false);
    }
  }, [isOpen, preSelectedReward]);

  const convertToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/png', 'image/jpeg', 'image/jpg'].includes(file.type)) {
      setError('Only PNG and JPG images are allowed');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must be less than 5MB');
      return;
    }

    try {
      const base64 = await convertToBase64(file);
      setProofImage(file);
      setProofImageBase64(base64);
      setProofImagePreview(URL.createObjectURL(file));
      setError('');
    } catch (err) {
      setError('Failed to process image');
    }
  };

  const handleSubmit = async () => {
    if (!selectedReward) {
      setError('Please select a reward');
      return;
    }

    if (!proofImageBase64) {
      setError('Please upload proof image');
      return;
    }

    if (currentKFP < selectedReward.points_required) {
      setError(`Insufficient KFP points. You need ${selectedReward.points_required} points but only have ${currentKFP}`);
      return;
    }

    if (selectedReward.stock === 0) {
      setError('This reward is out of stock');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Get member ID from members table
      const { data: memberData, error: memberError } = await supabase
        .from('members')
        .select('id')
        .eq('email', userEmail)
        .maybeSingle();

      if (memberError) {
        console.error('Error fetching member data:', memberError);
        throw new Error('Failed to fetch member data. Please try again.');
      }

      if (!memberData) {
        throw new Error('Member not found. Please login again.');
      }

      const memberId = memberData.id;

      // Check current KFP balance from kfp_summary
      const { data: kfpSummary, error: kfpError } = await supabase
        .from('kfp_summary')
        .select('total_kfp_points')
        .eq('user_id', memberId)
        .maybeSingle();

      if (kfpError) {
        console.error('Error fetching KFP summary:', kfpError);
        throw new Error('Failed to fetch KFP balance. Please try again.');
      }

      if (!kfpSummary) {
        throw new Error('KFP summary not found. Please contact admin.');
      }

      const currentPoints = kfpSummary.total_kfp_points || 0;
      if (currentPoints < selectedReward.points_required) {
        setError(`Insufficient KFP points. You need ${selectedReward.points_required} points but only have ${currentPoints}`);
        setLoading(false);
        return;
      }

      // Deduct KFP points first
      const newTotal = currentPoints - selectedReward.points_required;
      const { error: updateError } = await supabase
        .from('kfp_summary')
        .update({
          total_kfp_points: newTotal,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', memberId);

      if (updateError) {
        console.error('Error updating KFP summary:', updateError);
        throw new Error('Failed to deduct KFP points. Please try again.');
      }

      // Insert claim request
      const { data: claimData, error: claimError } = await supabase
        .from('claim_rewards')
        .insert({
          user_id: String(memberId),
          user_email: userEmail,
          reward_id: selectedReward.id,
          points_used: selectedReward.points_required,
          proof_image_url: proofImageBase64,
          proof_link: proofLink || null,
          additional_info: additionalInfo || null,
          status: 'Pending',
        })
        .select()
        .single();

      if (claimError) {
        console.error('Error inserting claim:', claimError);

        // Rollback KFP deduction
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

        throw new Error('Failed to submit claim request. Please try again.');
      }

      // Create redeem_requests record immediately with Pending status
      const { error: redeemError } = await supabase
        .from('redeem_requests')
        .insert({
          user_id: memberId,
          reward_id: selectedReward.id,
          points_spent: selectedReward.points_required,
          account_id: `CLAIM-${claimData.id.substring(0, 8)}`,
          account_email: userEmail,
          account_type: 'Claim Reward',
          investor_id: 'N/A',
          investor_password: 'N/A',
          server_name: `Status: Pending Review`,
          invoice_id: `CLAIM-${Date.now()}`,
          status: 'pending',
          admin_notes: null,
          requested_at: new Date().toISOString(),
          processed_at: null,
          created_at: new Date().toISOString(),
          rejection_reason: null,
          refund_percentage: 0,
          refund_amount: 0,
          is_refunded: false,
          proof_link: proofLink || null,
        });

      if (redeemError) {
        console.error('Error creating redeem request:', redeemError);
        // Don't fail the whole process, just log the error
        // The admin can still see it in claim_rewards table
      }

      // Update stock
      if (selectedReward.stock > 0) {
        const { error: stockError } = await supabase
          .from('rewards_catalog')
          .update({ stock: selectedReward.stock - 1 })
          .eq('id', selectedReward.id);

        if (stockError) console.error('Error updating stock:', stockError);
      }

      setSuccess(true);
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 2000);
    } catch (err: any) {
      console.error('Error submitting claim:', err);
      const errorMessage = err?.message || 'Failed to submit claim request. Please try again.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/10 rounded-lg">
              <Gift className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-white">Claim Rewards</h2>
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
              <h3 className="text-2xl font-bold text-white mb-2">Claim Submitted!</h3>
              <p className="text-white/70 text-center">
                Your reward claim has been submitted for review. Admin will process it shortly.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 backdrop-blur-sm">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-blue-300 font-medium">Your Available KFP: {currentKFP.toFixed(2)} points</p>
                    <p className="text-white/60 text-sm mt-1">
                      Select a reward and provide proof to claim it
                    </p>
                  </div>
                </div>
              </div>

              {error && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 backdrop-blur-sm">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                    <p className="text-red-300">{error}</p>
                  </div>
                </div>
              )}

              {selectedReward && (
                <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-4 backdrop-blur-sm mb-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-white mb-1">Selected Reward</h3>
                      <p className="text-sm text-white/70 mb-2">{selectedReward.title}</p>
                      <div className="flex items-center gap-4 text-sm">
                        <span className="text-white/60">{selectedReward.category}</span>
                        <span className="text-green-400 font-bold">{selectedReward.points_required} pts</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {selectedReward && (
                <div className="space-y-4 pt-4 border-t border-white/10">
                  <div>
                    <label className="block text-sm font-medium text-white/80 mb-2">
                      Proof Image <span className="text-red-400">*</span>
                      <span className="text-xs text-white/50 ml-2">(PNG/JPG, max 5MB)</span>
                    </label>
                    <div className="space-y-3">
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/jpg"
                        onChange={handleImageChange}
                        className="hidden"
                        id="proof-image"
                      />
                      <label
                        htmlFor="proof-image"
                        className="flex items-center justify-center gap-2 px-4 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl cursor-pointer transition-colors backdrop-blur-sm"
                      >
                        <Upload className="w-5 h-5 text-white/60" />
                        <span className="text-white/80">
                          {proofImage ? proofImage.name : 'Upload Proof Image'}
                        </span>
                      </label>
                      {proofImagePreview && (
                        <div className="relative w-full h-48 rounded-xl overflow-hidden border border-white/10 bg-black/20">
                          <img
                            src={proofImagePreview}
                            alt="Proof preview"
                            className="w-full h-full object-contain"
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-white/80 mb-2">
                      Proof Link <span className="text-xs text-white/50">(Optional)</span>
                    </label>
                    <div className="relative">
                      <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                      <input
                        type="url"
                        value={proofLink}
                        onChange={(e) => setProofLink(e.target.value)}
                        placeholder="https://example.com/proof"
                        className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-blue-500/50 backdrop-blur-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-white/80 mb-2">
                      Additional Information <span className="text-xs text-white/50">(Optional)</span>
                    </label>
                    <textarea
                      value={additionalInfo}
                      onChange={(e) => setAdditionalInfo(e.target.value)}
                      placeholder="Any additional information for the admin..."
                      rows={3}
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-blue-500/50 resize-none backdrop-blur-sm"
                    />
                  </div>
                </div>
              )}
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
              disabled={loading || !selectedReward || !proofImageBase64}
              className="px-6 py-3 bg-blue-600/80 hover:bg-blue-600 text-white rounded-xl font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed backdrop-blur-sm"
            >
              {loading ? 'Submitting...' : 'Submit Claim'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ClaimRewardsModal;
