import React, { useState, useEffect } from 'react';
import { Member, TradingAccount, authService, tradingAccountService } from '../lib/supabase';
import { SidebarProvider } from '../contexts/SidebarContext';
import MainLayout from './dashboard/MainLayout';
import DashboardOverview from './dashboard/DashboardOverview';
import JournalTrading from './JournalTrading';
import CalendarPNL from './CalendarPNL';
import TradingStatistics from './TradingStatistics';
import Calculator from './dashboard/Calculator';
import ResourceMenu from './resources/ResourceMenu';
import AccountManagement from './dashboard/AccountManagement';
import ReasonAnalysis from './ReasonAnalysis';
import MemberFeedback from './member/MemberFeedback';
import UpgradeMember from './member/UpgradeMember';
import ExpirationNotification from './ExpirationNotification';
import { useExpirationCheck } from '../hooks/useExpirationCheck';

interface MemberDashboardProps {
  onLogout: () => void;
  userEmail: string;
}

const MemberDashboard: React.FC<MemberDashboardProps> = ({ onLogout, userEmail }) => {
  const [activeTab, setActiveTab] = useState(() => {
    const savedTab = localStorage.getItem('activeTab');
    if (savedTab) {
      localStorage.removeItem('activeTab');
      return savedTab;
    }
    return 'dashboard';
  });
  const [memberData, setMemberData] = useState<Member | null>(null);
  const [tradingAccounts, setTradingAccounts] = useState<TradingAccount[]>([]);
  const [selectedAccountId, setSelectedAccountId] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);

  const { isExpired, isExpiringSoon, daysRemaining, wasDowngraded, previousType } = useExpirationCheck(memberData);

  // Load member data
  useEffect(() => {
    const loadMemberData = async () => {
      try {
        const result = await authService.getAllMembers();
        if (result.success && result.members) {
          const currentMember = result.members.find(member => member.email === userEmail);
          if (currentMember) {
            setMemberData(currentMember);
            
            // Load trading accounts for this member
            const accountsResult = await tradingAccountService.getTradingAccountsByMemberId(currentMember.id);
            if (accountsResult.success && accountsResult.accounts) {
              setTradingAccounts(accountsResult.accounts);
              // Set first account as selected by default
              if (accountsResult.accounts.length > 0) {
                setSelectedAccountId(accountsResult.accounts[0].id);
              }
            }
          }
        }
      } catch (error) {
        console.error('Error loading member data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadMemberData();
  }, [userEmail]);

  // Reload accounts when new account is created
  const handleAccountCreated = async () => {
    if (memberData) {
      const accountsResult = await tradingAccountService.getTradingAccountsByMemberId(memberData.id);
      if (accountsResult.success && accountsResult.accounts) {
        setTradingAccounts(accountsResult.accounts);
        // Select the newly created account (last one)
        if (accountsResult.accounts.length > 0) {
          const newAccount = accountsResult.accounts[accountsResult.accounts.length - 1];
          setSelectedAccountId(newAccount.id);
        }
      }
    }
  };

  useEffect(() => {
    if (wasDowngraded && previousType) {
      const timer = setTimeout(() => {
        window.location.reload();
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [wasDowngraded, previousType]);

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex items-center justify-center min-h-96">
          <div className="flex flex-col items-center gap-4">
            <div className="w-8 h-8 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-slate-400">Loading member data...</p>
          </div>
        </div>
      );
    }

    if (!selectedAccountId && activeTab !== 'accounts') {
      return (
        <div className="flex items-center justify-center min-h-96">
          <div className="text-center">
            <p className="text-slate-400 text-lg mb-4">Tidak ada akun trading yang dipilih</p>
            <button
              onClick={() => setActiveTab('accounts')}
              className="bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300"
            >
              Kelola Akun Trading
            </button>
          </div>
        </div>
      );
    }

    // Get selected account data
    const selectedAccount = tradingAccounts.find(acc => acc.id === selectedAccountId);

    switch (activeTab) {
      case 'dashboard':
        return <DashboardOverview selectedAccountId={selectedAccountId} />;
      case 'journal':
        return <JournalTrading selectedAccountId={selectedAccountId} memberData={memberData} userEmail={userEmail} selectedAccount={selectedAccount} />;
      case 'calendar':
        return <CalendarPNL selectedAccountId={selectedAccountId} userEmail={userEmail} />;
      case 'statistics':
        return <TradingStatistics selectedAccountId={selectedAccountId} />;
      case 'calculator':
        return <Calculator />;
      case 'resources':
        return <ResourceMenu memberType={memberData?.member_type || 'regular'} />;
      case 'accounts':
        return memberData ? <AccountManagement memberData={memberData} onAccountCreated={handleAccountCreated} /> : null;
      case 'reason-analysis':
        return <ReasonAnalysis selectedAccountId={selectedAccountId} />;
      case 'feedback':
        return memberData ? <MemberFeedback memberData={memberData} /> : null;
      case 'upgrade':
        return memberData ? <UpgradeMember memberData={memberData} /> : null;
      default:
        return <DashboardOverview selectedAccountId={selectedAccountId} memberData={memberData} />;
    }
  };

  return (
    <SidebarProvider>
      <MainLayout
        activeTab={activeTab}
        onTabChange={setActiveTab}
        memberData={memberData}
        tradingAccounts={tradingAccounts}
        selectedAccountId={selectedAccountId}
        onAccountSelect={setSelectedAccountId}
        userEmail={userEmail}
        onLogout={onLogout}
      >
        {memberData && isExpiringSoon && daysRemaining !== null && (
          <ExpirationNotification
            member={memberData}
            daysRemaining={daysRemaining}
            isExpiringSoon={isExpiringSoon}
          />
        )}
        {renderContent()}
      </MainLayout>
    </SidebarProvider>
  );
};

export default MemberDashboard;