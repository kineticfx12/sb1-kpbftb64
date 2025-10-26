import React from 'react';
import { useSidebar } from '../../contexts/SidebarContext';
import Sidebar from './Sidebar';
import HamburgerButton from './HamburgerButton';
import { Member, TradingAccount } from '../../lib/supabase';

interface MainLayoutProps {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
  memberData?: Member | null;
  tradingAccounts?: TradingAccount[];
  selectedAccountId?: string;
  onAccountSelect?: (accountId: string) => void;
  userEmail: string;
  onLogout: () => void;
}

const MainLayout: React.FC<MainLayoutProps> = ({
  children,
  activeTab,
  onTabChange,
  memberData,
  tradingAccounts = [],
  selectedAccountId = '',
  onAccountSelect,
  userEmail,
  onLogout
}) => {
  const { isExpanded, isMobile } = useSidebar();

  return (
    <div className="min-h-screen bg-gradient-radial from-slate-900 via-slate-800 to-black relative">
      {/* Background Effects */}
      <div className="fixed inset-0 bg-gradient-to-br from-blue-950/20 via-transparent to-cyan-950/20 pointer-events-none" />
      
      {/* Sidebar */}
      <Sidebar 
        activeTab={activeTab}
        onTabChange={onTabChange}
        memberData={memberData}
        tradingAccounts={tradingAccounts}
        selectedAccountId={selectedAccountId}
        onAccountSelect={onAccountSelect}
        userEmail={userEmail}
        onLogout={onLogout}
      />
      
      {/* Hamburger Button */}
      <HamburgerButton />
      
      {/* Main Content */}
      <div 
        className={`min-h-screen transition-all duration-300 ease-in-out ${
          isMobile 
            ? 'ml-0' // Mobile: always full width
            : isExpanded 
            ? 'ml-60' // Desktop expanded: 240px sidebar width
            : 'ml-0' // Desktop collapsed: full width
        }`}
      >
        <div className="relative z-10">
          {children}
        </div>
      </div>
    </div>
  );
};

export default MainLayout;