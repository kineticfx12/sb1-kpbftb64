import { useEffect, useState } from 'react';
import { authService, Member } from '../lib/supabase';

interface ExpirationStatus {
  isExpired: boolean;
  isExpiringSoon: boolean;
  daysRemaining: number | null;
  wasDowngraded?: boolean;
  previousType?: string;
}

export const useExpirationCheck = (member: Member | null, intervalMinutes: number = 5) => {
  const [expirationStatus, setExpirationStatus] = useState<ExpirationStatus>({
    isExpired: false,
    isExpiringSoon: false,
    daysRemaining: null,
  });
  const [isChecking, setIsChecking] = useState(false);

  const checkExpiration = async () => {
    if (!member || member.member_type === 'regular' || member.member_type === 'admin') {
      setExpirationStatus({
        isExpired: false,
        isExpiringSoon: false,
        daysRemaining: null,
      });
      return;
    }

    if (!member.membership_expires_at) {
      setExpirationStatus({
        isExpired: false,
        isExpiringSoon: false,
        daysRemaining: null,
      });
      return;
    }

    setIsChecking(true);

    try {
      const result = await authService.checkMemberExpiration(member.id);

      if (result.success) {
        setExpirationStatus({
          isExpired: result.isExpired || false,
          isExpiringSoon: result.isExpiringSoon || false,
          daysRemaining: result.daysRemaining !== undefined ? result.daysRemaining : null,
          wasDowngraded: result.wasDowngraded,
          previousType: result.previousType,
        });

        if (result.isExpired && result.wasDowngraded) {
          window.dispatchEvent(new CustomEvent('membership-expired', {
            detail: {
              previousType: result.previousType,
              newType: 'regular'
            }
          }));
        }
      }
    } catch (error) {
      console.error('Error checking membership expiration:', error);
    } finally {
      setIsChecking(false);
    }
  };

  useEffect(() => {
    checkExpiration();

    const intervalMs = intervalMinutes * 60 * 1000;
    const interval = setInterval(checkExpiration, intervalMs);

    return () => clearInterval(interval);
  }, [member?.id, member?.membership_expires_at]);

  return {
    ...expirationStatus,
    isChecking,
    recheckExpiration: checkExpiration,
  };
};
