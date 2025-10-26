import React, { useState, useEffect, Component, ReactNode } from 'react';
import { useNavigate, Routes, Route } from 'react-router-dom';
import { Member, authService } from '../lib/supabase';
import TopBar from '../components/v2/TopBar';
import DashboardOverviewV2 from '../components/v2/DashboardOverviewV2';
import DashboardV2Journal from './DashboardV2Journal';
import DashboardV2Statistics from './DashboardV2Statistics';
import DashboardV2Affiliate from './DashboardV2Affiliate';
import DashboardV2Playbooks from './DashboardV2Playbooks';
import DashboardV2Calendar from './DashboardV2Calendar';
import DashboardV2KFP from './DashboardV2KFP';
import DashboardV2Support from './DashboardV2Support';
import DashboardV2RedeemHistory from './DashboardV2RedeemHistory';
import DashboardV2PayoutProof from './DashboardV2PayoutProof';
import DashboardV2PayoutHistory from './DashboardV2PayoutHistory';
import { DataRefreshProvider } from '../contexts/DataRefreshContext';
import '../styles/dashboardv2.css';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Dashboard V2 Error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="dashboardv2-bg min-h-screen flex items-center justify-center p-4">
          <div className="v2-glass-card max-w-md w-full text-center p-8">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-red-400 to-pink-500 flex items-center justify-center">
              <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mb-3">Something went wrong</h2>
            <p className="text-slate-600 mb-2">{this.state.error?.message || 'An error occurred'}</p>
            <p className="text-sm text-slate-500 mb-6">Dashboard V2 encountered an error. Please try again.</p>
            <button
              onClick={() => {
                this.setState({ hasError: false, error: null });
                window.location.href = '/dashboard-v2';
              }}
              className="v2-btn v2-btn-primary w-full"
            >
              Reload Dashboard
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

interface DashboardV2Props {
  userEmail: string;
  onLogout: () => void;
}

const DashboardV2: React.FC<DashboardV2Props> = ({ userEmail, onLogout }) => {
  const [memberData, setMemberData] = useState<Member | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showAccessDenied, setShowAccessDenied] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const loadMemberData = async () => {
      try {
        console.log('[DashboardV2] Loading member data for:', userEmail);

        if (!userEmail) {
          console.log('[DashboardV2] No email provided, redirecting...');
          navigate('/member-area');
          return;
        }

        setIsLoading(true);
        setShowAccessDenied(false);
        setMemberData(null);

        const result = await authService.getMemberByEmail(userEmail);

        if (result.success && result.member) {
          console.log('[DashboardV2] Member found:', result.member.email, '| Type:', result.member.member_type);

          const hasAccess = result.member.member_type === 'advance' ||
                           result.member.member_type === 'priority' ||
                           result.member.member_type === 'admin';

          if (!hasAccess) {
            console.log('[DashboardV2] Access denied - member type:', result.member.member_type);
            setShowAccessDenied(true);
          } else {
            console.log('[DashboardV2] ✓ Access granted - User ID:', result.member.id);
            setMemberData(result.member);
          }
        } else {
          console.error('[DashboardV2] Failed to load member:', result.error);
        }
      } catch (error) {
        console.error('[DashboardV2] Error loading member data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadMemberData();
  }, [userEmail, navigate]);

  if (isLoading) {
    return (
      <div className="dashboardv2-bg flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-600">Loading Dashboard V2...</p>
        </div>
      </div>
    );
  }

  if (showAccessDenied) {
    return (
      <div className="dashboardv2-bg min-h-screen flex items-center justify-center p-4">
        <div className="v2-glass-card max-w-md w-full text-center p-8 v2-animate-fade">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-red-400 to-pink-500 flex items-center justify-center">
            <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-3">Access Restricted</h2>
          <p className="text-slate-600 mb-6">
            Dashboard V2 hanya tersedia untuk Member Advance, Priority, dan Admin. Upgrade Role Anda sekarang untuk mengakses fitur-fitur premium!
          </p>
          <div className="flex flex-col gap-3">
            <button
              onClick={() => navigate('/member-area')}
              className="v2-btn v2-btn-primary w-full"
            >
              Upgrade Sekarang
            </button>
            <button
              onClick={() => navigate('/member-area')}
              className="v2-btn v2-btn-secondary w-full"
            >
              Kembali ke Dashboard Utama
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!memberData) {
    return (
      <div className="dashboardv2-bg min-h-screen flex items-center justify-center">
        <p className="text-slate-600">Member data not found</p>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <DataRefreshProvider>
        <div className="dashboardv2-bg min-h-screen">
          <TopBar userEmail={userEmail} />
          <div className="dashboardv2-container">
            <Routes>
              <Route index element={<DashboardOverviewV2 memberData={memberData} />} />
              <Route path="journal" element={<DashboardV2Journal />} />
              <Route path="statistics" element={<DashboardV2Statistics />} />
              <Route path="affiliate" element={<DashboardV2Affiliate />} />
              <Route path="playbooks" element={<DashboardV2Playbooks />} />
              <Route path="calendar" element={<DashboardV2Calendar />} />
              <Route path="kfp" element={<DashboardV2KFP />} />
              <Route path="redeem-history" element={<DashboardV2RedeemHistory />} />
              <Route path="payout-history" element={<DashboardV2PayoutHistory />} />
              <Route path="payout-proof" element={<DashboardV2PayoutProof />} />
              <Route path="support" element={<DashboardV2Support />} />
            </Routes>
          </div>
        </div>
      </DataRefreshProvider>
    </ErrorBoundary>
  );
};

export default DashboardV2;
