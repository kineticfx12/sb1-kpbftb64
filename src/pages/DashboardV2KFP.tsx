import React, { useState, useEffect } from 'react';
import { Award, TrendingUp, Gift, X, Tag, Package, History } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useDataRefresh } from '../contexts/DataRefreshContext';
import RequestPayoutModal from '../components/member/RequestPayoutModal';
import ClaimRewardsModal from '../components/member/ClaimRewardsModal';
import '../styles/dashboardv2.css';

interface KFPData {
  total_points: number;
  total_pips: number;
}

interface Reward {
  id: string;
  name: string;
  description: string;
  points_required: number;
  stock: number;
  category: string;
  is_active: boolean;
  created_at: string;
}

interface EarningRule {
  id: string;
  title: string;
  description: string;
  icon: string;
  points_value: number;
  requirement: string;
  is_active: boolean;
  sort_order: number;
}

const DashboardV2KFP: React.FC = () => {
  const navigate = useNavigate();
  const [kfpData, setKfpData] = useState<KFPData>({ total_points: 0, total_pips: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [showPayoutModal, setShowPayoutModal] = useState(false);
  const [showClaimRewardsModal, setShowClaimRewardsModal] = useState(false);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [isLoadingRewards, setIsLoadingRewards] = useState(false);
  const [selectedReward, setSelectedReward] = useState<Reward | null>(null);
  const [earningRules, setEarningRules] = useState<EarningRule[]>([]);
  const [isLoadingRules, setIsLoadingRules] = useState(true);
  const [userEmail, setUserEmail] = useState('');
  const [userId, setUserId] = useState('');
  const { refreshTrigger } = useDataRefresh();

  useEffect(() => {
    loadKFPData();
    loadEarningRules();
    loadUserData();
  }, [refreshTrigger]);

  const loadUserData = () => {
    const email = localStorage.getItem('userEmail') || '';
    const id = localStorage.getItem('userId') || '';
    setUserEmail(email);
    setUserId(id);
  };

  const loadEarningRules = async () => {
    try {
      setIsLoadingRules(true);
      const { data, error } = await supabase
        .from('kfp_earning_rules')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true });

      if (error) throw error;
      setEarningRules(data || []);
    } catch (error) {
      console.error('Error loading earning rules:', error);
    } finally {
      setIsLoadingRules(false);
    }
  };

  const loadRewards = async () => {
    try {
      setIsLoadingRewards(true);
      const { data, error } = await supabase
        .from('rewards_catalog')
        .select('*')
        .eq('is_active', true)
        .order('points_required', { ascending: true });

      if (error) throw error;
      setRewards(data || []);
    } catch (error) {
      console.error('Error loading rewards:', error);
    } finally {
      setIsLoadingRewards(false);
    }
  };

  const canAfford = (pointsRequired: number) => {
    return kfpData.total_points >= pointsRequired;
  };

  const loadKFPData = async () => {
    try {
      const userEmail = localStorage.getItem('userEmail');
      if (!userEmail) return;

      // Get member ID from members table
      const { data: member } = await supabase
        .from('members')
        .select('id')
        .eq('email', userEmail)
        .maybeSingle();

      if (!member) {
        console.error('Member not found');
        return;
      }

      // Try to fetch existing KFP summary
      const { data: summary, error } = await supabase
        .from('kfp_summary')
        .select('total_kfp_points, total_winning_pips')
        .eq('user_id', member.id)
        .maybeSingle();

      // If no summary exists, create one for this member
      if (!summary) {
        console.log('Creating new KFP summary for user:', member.id);

        const { data: newSummary, error: insertError } = await supabase
          .from('kfp_summary')
          .insert({
            user_id: member.id,
            total_trades: 0,
            winning_trades: 0,
            losing_trades: 0,
            total_winning_pips: 0,
            total_losing_pips: 0,
            net_pips: 0,
            total_kfp_points: 0,
            total_profit: 0,
            total_loss: 0,
            net_profit: 0,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          })
          .select('total_kfp_points, total_winning_pips')
          .single();

        if (insertError) {
          console.error('Error creating KFP summary:', insertError);
        }

        setKfpData({
          total_points: newSummary?.total_kfp_points || 0,
          total_pips: newSummary?.total_winning_pips || 0
        });
      } else {
        setKfpData({
          total_points: summary.total_kfp_points || 0,
          total_pips: summary.total_winning_pips || 0
        });
      }
    } catch (error) {
      console.error('Error loading KFP data:', error);
      // Set default values on error
      setKfpData({
        total_points: 0,
        total_pips: 0
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6 v2-animate-fade">
      <div>
        <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-slate-800">Kinetic Family Points (KFP)</h1>
        <p className="text-sm sm:text-base text-slate-600 mt-1">Earn points from your trading performance</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
        <div className="v2-stat-card">
          <div className="flex flex-col sm:flex-row items-start sm:justify-between gap-2 sm:gap-0">
            <div className="flex-1 w-full">
              <div className="text-lg sm:text-xl md:text-2xl font-bold mb-1 text-purple-600">{kfpData.total_points.toFixed(0)}</div>
              <div className="text-xs sm:text-sm text-slate-600 font-medium">Total KFP Points</div>
            </div>
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg flex-shrink-0">
              <Award className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </div>
          </div>
        </div>

        <div className="v2-stat-card">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="v2-stat-value text-blue-600">{kfpData.total_pips.toFixed(0)}</div>
              <div className="v2-stat-label">Total Winning Pips</div>
            </div>
            <div className="v2-stat-icon bg-gradient-to-br from-blue-500 to-cyan-500">
              <TrendingUp className="w-6 h-6" />
            </div>
          </div>
        </div>
      </div>

      <div className="v2-glass-card">
        <h3 className="text-base sm:text-lg font-semibold text-slate-800 mb-3 sm:mb-4 flex items-center gap-2">
          <Gift className="w-4 h-4 sm:w-5 sm:h-5" />
          How to Earn KFP Points
        </h3>
        {isLoadingRules ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full"></div>
          </div>
        ) : earningRules.length === 0 ? (
          <div className="text-center py-8 text-slate-600">
            <p>No earning rules available at the moment.</p>
          </div>
        ) : (
          <div className="space-y-3 sm:space-y-4">
            {earningRules.map((rule, index) => {
              const iconColors = [
                { bg: 'bg-blue-100', text: 'text-blue-600' },
                { bg: 'bg-green-100', text: 'text-green-600' },
                { bg: 'bg-purple-100', text: 'text-purple-600' },
                { bg: 'bg-orange-100', text: 'text-orange-600' },
                { bg: 'bg-pink-100', text: 'text-pink-600' },
              ];
              const color = iconColors[index % iconColors.length];

              const IconComponent = rule.icon === 'trending-up' ? TrendingUp : rule.icon === 'gift' ? Gift : Award;

              return (
                <div key={rule.id} className="bg-white/40 rounded-xl p-3 sm:p-4 border border-slate-200">
                  <div className="flex items-start gap-3 sm:gap-4">
                    <div className={`w-10 h-10 sm:w-12 sm:h-12 ${color.bg} rounded-full flex items-center justify-center flex-shrink-0`}>
                      <IconComponent className={`w-5 h-5 sm:w-6 sm:h-6 ${color.text}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm sm:text-base font-semibold text-slate-800 mb-1">{rule.title}</h4>
                      <p className="text-xs sm:text-sm text-slate-600">{rule.description}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <span className={`text-lg sm:text-2xl font-bold ${color.text}`}>+{rule.points_value}</span>
                      {rule.requirement && (
                        <p className="text-[10px] sm:text-xs text-slate-500 whitespace-nowrap">{rule.requirement}</p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="v2-glass-card">
        <h3 className="text-base sm:text-lg font-semibold text-slate-800 mb-3 sm:mb-4">Redeem Your Points</h3>
        <p className="text-sm sm:text-base text-slate-600 mb-3 sm:mb-4">Use your KFP points to get exclusive benefits and rewards</p>
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => setShowPayoutModal(true)}
            className="v2-btn v2-btn-primary text-sm flex-1 sm:flex-initial"
          >
            <Gift className="w-4 h-4 inline-block mr-2" />
            Request Payout
          </button>
          <button
            onClick={() => {
              setShowClaimRewardsModal(true);
              loadRewards();
            }}
            className="v2-btn bg-green-600 hover:bg-green-700 text-white text-sm flex-1 sm:flex-initial"
          >
            <Award className="w-4 h-4 inline-block mr-2" />
            Claim Rewards
          </button>
          <button
            onClick={() => navigate('/dashboard-v2/redeem-history')}
            className="v2-btn bg-slate-600 hover:bg-slate-700 text-white text-sm flex-1 sm:flex-initial"
          >
            <History className="w-4 h-4 inline-block mr-2" />
            Riwayat Redeem
          </button>
          <button
            onClick={() => navigate('/dashboard-v2/payout-history')}
            className="v2-btn bg-purple-600 hover:bg-purple-700 text-white text-sm flex-1 sm:flex-initial"
          >
            <History className="w-4 h-4 inline-block mr-2" />
            Riwayat Payout
          </button>
        </div>
      </div>

      {showPayoutModal && (
        <RequestPayoutModal
          isOpen={showPayoutModal}
          onClose={() => setShowPayoutModal(false)}
          userId={userId}
          userEmail={userEmail}
          currentKFP={kfpData.total_points}
          onSuccess={() => {
            loadKFPData();
          }}
        />
      )}

      {showClaimRewardsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowClaimRewardsModal(false)}
          />

          <div className="relative bg-white/5 backdrop-blur-xl rounded-2xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-hidden border border-white/10">
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/10 rounded-lg">
                  <Award className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">Claim Rewards</h2>
                  <p className="text-sm text-white/60 mt-1">
                    Your KFP Points: <span className="font-bold text-white">{kfpData.total_points.toFixed(0)}</span>
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowClaimRewardsModal(false)}
                className="text-white/60 hover:text-white transition-colors p-2 hover:bg-white/10 rounded-lg"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto max-h-[calc(90vh-160px)]">
              {isLoadingRewards ? (
                <div className="flex items-center justify-center py-16">
                  <div className="animate-spin w-12 h-12 border-4 border-white/20 border-t-green-400 rounded-full"></div>
                </div>
              ) : rewards.length === 0 ? (
                <div className="text-center py-16">
                  <Package className="w-16 h-16 text-white/40 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-white mb-2">No Rewards Available</h3>
                  <p className="text-white/60">Check back later for exciting rewards!</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {rewards.map((reward) => {
                    const affordable = canAfford(reward.points_required);
                    const outOfStock = reward.stock === 0;
                    const isUnlimited = reward.stock === -1;

                    return (
                      <div
                        key={reward.id}
                        className={`p-4 rounded-xl border backdrop-blur-sm transition-all ${
                          affordable && !outOfStock
                            ? 'border-green-400/40 bg-green-500/10 hover:bg-green-500/20'
                            : 'border-white/10 bg-white/5 hover:bg-white/10'
                        } ${outOfStock ? 'opacity-50' : ''}`}
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <h4 className="font-semibold text-white text-lg mb-1">
                              {reward.name}
                            </h4>
                            <span className="inline-block px-2 py-1 bg-white/10 text-white/70 text-xs rounded-lg">
                              {reward.category}
                            </span>
                          </div>
                          <div className="text-right ml-3">
                            <div className="text-2xl font-bold text-green-400">
                              {reward.points_required}
                            </div>
                            <div className="text-xs text-white/50">points</div>
                          </div>
                        </div>

                        <p className="text-sm text-white/70 mb-4">{reward.description}</p>

                        <div className="flex items-center justify-between pt-3 border-t border-white/10">
                          <div className="text-xs">
                            {outOfStock ? (
                              <span className="text-red-400 bg-red-500/20 px-2 py-1 rounded-lg">Out of Stock</span>
                            ) : isUnlimited ? (
                              <span className="text-green-400 bg-green-500/20 px-2 py-1 rounded-lg">Unlimited</span>
                            ) : (
                              <span className="text-white/60 bg-white/10 px-2 py-1 rounded-lg">Stock: {reward.stock}</span>
                            )}
                          </div>
                          <button
                            disabled={!affordable || outOfStock}
                            onClick={() => {
                              if (affordable && !outOfStock) {
                                setSelectedReward(reward);
                                setShowClaimRewardsModal(false);
                              }
                            }}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                              affordable && !outOfStock
                                ? 'bg-green-600/80 hover:bg-green-600 text-white'
                                : 'bg-white/5 text-white/40 cursor-not-allowed'
                            }`}
                          >
                            {outOfStock ? 'Unavailable' : affordable ? 'Claim' : 'Not Enough'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {selectedReward && (
        <ClaimRewardsModal
          isOpen={!!selectedReward}
          onClose={() => setSelectedReward(null)}
          userId={userId}
          userEmail={userEmail}
          currentKFP={kfpData.total_points}
          preSelectedReward={selectedReward}
          onSuccess={() => {
            loadKFPData();
            setSelectedReward(null);
          }}
        />
      )}
    </div>
  );
};

export default DashboardV2KFP;
