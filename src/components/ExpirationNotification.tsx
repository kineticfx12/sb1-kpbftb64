import React, { useState, useEffect } from 'react';
import { AlertCircle, X, Crown, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Member } from '../lib/supabase';

interface ExpirationNotificationProps {
  member: Member;
  daysRemaining: number | null;
  isExpiringSoon: boolean;
}

const ExpirationNotification: React.FC<ExpirationNotificationProps> = ({
  member,
  daysRemaining,
  isExpiringSoon,
}) => {
  const [isDismissed, setIsDismissed] = useState(false);
  const [showExpiredModal, setShowExpiredModal] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleMembershipExpired = (event: CustomEvent) => {
      setShowExpiredModal(true);
    };

    window.addEventListener('membership-expired', handleMembershipExpired as EventListener);

    return () => {
      window.removeEventListener('membership-expired', handleMembershipExpired as EventListener);
    };
  }, []);

  useEffect(() => {
    const dismissedKey = `expiration-dismissed-${member.id}-${daysRemaining}`;
    const dismissed = sessionStorage.getItem(dismissedKey);
    if (dismissed) {
      setIsDismissed(true);
    }
  }, [member.id, daysRemaining]);

  const handleDismiss = () => {
    const dismissedKey = `expiration-dismissed-${member.id}-${daysRemaining}`;
    sessionStorage.setItem(dismissedKey, 'true');
    setIsDismissed(true);
  };

  const handleUpgradeClick = () => {
    navigate('/member-area');
  };

  if (isDismissed || !isExpiringSoon || daysRemaining === null) {
    return null;
  }

  const urgencyLevel = daysRemaining <= 1 ? 'critical' : daysRemaining <= 3 ? 'warning' : 'info';

  const bgColor = urgencyLevel === 'critical' ? 'from-red-500/20 to-red-600/10' :
                  urgencyLevel === 'warning' ? 'from-yellow-500/20 to-yellow-600/10' :
                  'from-blue-500/20 to-blue-600/10';

  const borderColor = urgencyLevel === 'critical' ? 'border-red-500/50' :
                      urgencyLevel === 'warning' ? 'border-yellow-500/50' :
                      'border-blue-500/50';

  const textColor = urgencyLevel === 'critical' ? 'text-red-400' :
                    urgencyLevel === 'warning' ? 'text-yellow-400' :
                    'text-blue-400';

  const iconColor = urgencyLevel === 'critical' ? 'text-red-400' :
                    urgencyLevel === 'warning' ? 'text-yellow-400' :
                    'text-blue-400';

  return (
    <>
      {/* Banner Notification */}
      <div className={`relative bg-gradient-to-r ${bgColor} backdrop-blur-sm border ${borderColor} p-4 mb-6 rounded-2xl shadow-lg animate-slide-down`}>
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 flex-1">
            <div className={`w-10 h-10 ${urgencyLevel === 'critical' ? 'animate-pulse' : ''}`}>
              <AlertCircle className={`w-10 h-10 ${iconColor}`} />
            </div>
            <div className="flex-1">
              <h3 className={`font-bold text-lg ${textColor}`}>
                {urgencyLevel === 'critical' ? '🚨 Membership Expiring Soon!' :
                 urgencyLevel === 'warning' ? '⚠️ Membership Expiring Soon' :
                 'ℹ️ Membership Expiring'}
              </h3>
              <p className="text-white text-sm">
                Your <span className="font-bold text-cyan-400">{member.member_type.toUpperCase()}</span> membership
                will expire in <span className="font-bold">{daysRemaining} day{daysRemaining !== 1 ? 's' : ''}</span>.
                {urgencyLevel === 'critical' && ' Renew now to avoid losing access!'}
              </p>
              {member.membership_expires_at && (
                <p className="text-slate-400 text-xs mt-1">
                  Expires on: {new Date(member.membership_expires_at).toLocaleDateString('id-ID', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleUpgradeClick}
              className="flex items-center gap-2 bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-400 hover:to-cyan-500 text-white px-6 py-3 rounded-xl font-bold transition-all duration-300 hover:scale-105 hover:shadow-lg"
            >
              <Crown className="w-5 h-5" />
              Renew Now
            </button>
            <button
              onClick={handleDismiss}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors duration-200"
              title="Dismiss"
            >
              <X className="w-5 h-5 text-slate-400" />
            </button>
          </div>
        </div>
      </div>

      {/* Expired Modal */}
      {showExpiredModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-gradient-to-br from-slate-900/95 to-slate-800/90 backdrop-blur-xl border border-red-500/50 rounded-3xl p-10 max-w-lg w-full shadow-2xl animate-scale-in">
            <div className="text-center">
              <div className="w-24 h-24 bg-gradient-to-r from-red-500 to-red-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-red-500/50 animate-pulse">
                <AlertCircle className="w-12 h-12 text-white" />
              </div>

              <h2 className="text-3xl font-black text-white mb-4">
                Membership Expired
              </h2>

              <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-6 mb-6">
                <p className="text-red-400 font-bold text-lg mb-2">
                  Your membership has expired
                </p>
                <p className="text-white text-base">
                  Your account has been downgraded to <span className="font-bold text-slate-400">Regular Member</span>.
                </p>
              </div>

              <p className="text-slate-300 mb-8">
                To continue enjoying premium features and benefits, please renew your membership now.
              </p>

              <div className="space-y-3">
                <button
                  onClick={() => {
                    setShowExpiredModal(false);
                    handleUpgradeClick();
                  }}
                  className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-400 hover:to-cyan-500 text-white px-8 py-4 rounded-xl font-bold transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-cyan-500/50"
                >
                  <Crown className="w-6 h-6" />
                  Renew Membership
                </button>
                <button
                  onClick={() => {
                    setShowExpiredModal(false);
                    window.location.reload();
                  }}
                  className="w-full bg-slate-700 hover:bg-slate-600 text-white px-8 py-4 rounded-xl font-bold transition-all duration-300"
                >
                  I Understand
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ExpirationNotification;
