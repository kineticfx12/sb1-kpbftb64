import React from 'react';
import { Crown, Star, Zap, Shield, Infinity, Calendar, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Member } from '../../lib/supabase';

interface MembershipStatusCardProps {
  member: Member;
}

const MembershipStatusCard: React.FC<MembershipStatusCardProps> = ({ member }) => {
  const navigate = useNavigate();

  const getMembershipIcon = () => {
    switch (member.member_type) {
      case 'priority':
        return { icon: Crown, color: 'from-amber-400 to-amber-500', bgColor: 'bg-amber-500/10', textColor: 'text-amber-400' };
      case 'advance':
        return { icon: Zap, color: 'from-sky-500 to-sky-600', bgColor: 'bg-sky-500/10', textColor: 'text-sky-400' };
      case 'pro':
        return { icon: Star, color: 'from-emerald-500 to-emerald-600', bgColor: 'bg-emerald-500/10', textColor: 'text-emerald-400' };
      case 'admin':
        return { icon: Shield, color: 'from-purple-500 to-purple-600', bgColor: 'bg-purple-500/10', textColor: 'text-purple-400' };
      default:
        return { icon: Shield, color: 'from-slate-500 to-slate-600', bgColor: 'bg-slate-500/10', textColor: 'text-slate-400' };
    }
  };

  const getDaysRemaining = () => {
    if (!member.membership_expires_at) return null;
    const now = new Date();
    const expires = new Date(member.membership_expires_at);
    const diff = expires.getTime() - now.getTime();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days > 0 ? days : 0;
  };

  const getProgressPercentage = () => {
    if (!member.membership_expires_at || !member.membership_activated_at) return 0;
    const now = new Date();
    const activated = new Date(member.membership_activated_at);
    const expires = new Date(member.membership_expires_at);
    const total = expires.getTime() - activated.getTime();
    const elapsed = now.getTime() - activated.getTime();
    const percentage = (elapsed / total) * 100;
    return Math.min(Math.max(percentage, 0), 100);
  };

  const membershipInfo = getMembershipIcon();
  const IconComponent = membershipInfo.icon;
  const daysRemaining = getDaysRemaining();
  const progressPercentage = getProgressPercentage();
  const isLifetime = !member.membership_expires_at && member.member_type !== 'regular';
  const isExpiringSoon = daysRemaining !== null && daysRemaining <= 7;

  if (member.member_type === 'regular') {
    return (
      <div className="bg-gradient-to-br from-slate-900/80 to-slate-800/60 backdrop-blur-sm border border-slate-600/40 rounded-2xl p-6 hover:border-cyan-400/50 transition-all duration-300">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-gradient-to-r from-slate-500 to-slate-600 rounded-xl flex items-center justify-center shadow-lg">
              <Shield className="w-7 h-7 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Regular Member</h3>
              <p className="text-slate-400 text-sm">Upgrade untuk akses premium</p>
            </div>
          </div>
          <button
            onClick={() => navigate('/member-area')}
            className="flex items-center gap-2 bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-400 hover:to-cyan-500 text-white px-6 py-3 rounded-xl font-bold transition-all duration-300 hover:scale-105"
          >
            <Crown className="w-5 h-5" />
            Upgrade
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-gradient-to-br ${membershipInfo.bgColor} backdrop-blur-sm border ${isExpiringSoon ? 'border-yellow-500/50 animate-pulse-border' : 'border-slate-600/40'} rounded-2xl p-6 hover:border-cyan-400/50 transition-all duration-300`}>
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className={`w-14 h-14 bg-gradient-to-r ${membershipInfo.color} rounded-xl flex items-center justify-center shadow-lg`}>
              <IconComponent className="w-7 h-7 text-white" />
            </div>
            <div>
              <h3 className={`text-xl font-bold ${membershipInfo.textColor} uppercase`}>
                {member.member_type} Member
              </h3>
              {isLifetime ? (
                <div className="flex items-center gap-2 mt-1">
                  <Infinity className="w-4 h-4 text-purple-400" />
                  <span className="text-purple-400 text-sm font-bold">Lifetime Membership</span>
                </div>
              ) : member.membership_expires_at ? (
                <p className="text-slate-400 text-sm mt-1">
                  Active until {new Date(member.membership_expires_at).toLocaleDateString('id-ID')}
                </p>
              ) : null}
            </div>
          </div>
          {!isLifetime && daysRemaining !== null && (
            <div className="text-right">
              <div className={`text-3xl font-black ${isExpiringSoon ? 'text-yellow-400' : membershipInfo.textColor}`}>
                {daysRemaining}
              </div>
              <div className="text-slate-400 text-xs">days left</div>
            </div>
          )}
        </div>

        {/* Progress Bar for non-lifetime memberships */}
        {!isLifetime && member.membership_expires_at && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <div className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                <span>
                  Started: {member.membership_activated_at
                    ? new Date(member.membership_activated_at).toLocaleDateString('id-ID')
                    : 'N/A'}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                <span>
                  Expires: {new Date(member.membership_expires_at).toLocaleDateString('id-ID')}
                </span>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-slate-700/50 rounded-full h-3 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  progressPercentage >= 90 ? 'bg-gradient-to-r from-red-500 to-red-600' :
                  progressPercentage >= 70 ? 'bg-gradient-to-r from-yellow-500 to-yellow-600' :
                  `bg-gradient-to-r ${membershipInfo.color}`
                }`}
                style={{ width: `${progressPercentage}%` }}
              />
            </div>

            {/* Status Message */}
            {isExpiringSoon && (
              <div className="flex items-center justify-between bg-yellow-500/20 border border-yellow-500/50 rounded-xl p-3 mt-2">
                <p className="text-yellow-400 text-sm font-bold">
                  ⚠️ Membership expiring soon! Renew to continue access.
                </p>
                <button
                  onClick={() => navigate('/member-area')}
                  className="flex items-center gap-2 bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-400 hover:to-cyan-500 text-white px-4 py-2 rounded-lg font-bold text-sm transition-all duration-300 hover:scale-105"
                >
                  Renew
                </button>
              </div>
            )}
          </div>
        )}

        {/* Lifetime Badge */}
        {isLifetime && (
          <div className="bg-purple-500/20 border border-purple-500/50 rounded-xl p-3">
            <p className="text-purple-400 text-sm font-bold text-center">
              🎉 You have lifetime access to all premium features!
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MembershipStatusCard;
