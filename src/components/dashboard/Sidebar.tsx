import React from 'react';
import {
  BarChart3,
  BookOpen,
  Calendar,
  Calculator,
  FileText,
  Home,
  ChevronLeft,
  ChevronDown,
  User,
  LogOut,
  MessageCircle,
  Settings,
  Brain,
  MessageSquare,
  Crown,
  Sparkles
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSidebar } from '../../contexts/SidebarContext';
import { Member, TradingAccount } from '../../lib/supabase';

interface MenuItem {
  id: string;
  label: string;
  icon: React.ComponentType<any>;
}

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  memberData?: Member | null;
  tradingAccounts?: TradingAccount[];
  selectedAccountId?: string;
  onAccountSelect?: (accountId: string) => void;
  userEmail: string;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
  memberData,
  tradingAccounts = [],
  selectedAccountId = '',
  onAccountSelect,
  userEmail,
  onLogout
}) => {
  const { isExpanded, toggleSidebar, isMobile } = useSidebar();
  const navigate = useNavigate();

  const menuSections = [
    {
      title: 'HALAMAN',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: Home },
        { id: 'dashboard-v2', label: 'Dashboard V2', icon: Sparkles },
        { id: 'resources', label: 'Resource Menu', icon: FileText }
      ]
    },
    {
      title: 'TRADING',
      items: [
        { id: 'journal', label: 'Journal Trading', icon: BookOpen },
        { id: 'calendar', label: 'Calendar PNL', icon: Calendar },
        { id: 'statistics', label: 'Trading Statistics', icon: BarChart3 },
        { id: 'reason-analysis', label: 'Reason Analysis', icon: Brain },
        { id: 'calculator', label: 'Calculator', icon: Calculator }
      ]
    },
    {
      title: 'OTHER',
      items: [
        { id: 'feedback', label: 'Masukan / Kritik', icon: MessageSquare },
        { id: 'accounts', label: 'Account Management', icon: Settings },
        { id: 'upgrade', label: 'Upgrade Member', icon: Crown }
      ]
    }
  ];

  const selectedAccount = tradingAccounts.find(acc => acc.id === selectedAccountId);

  const handleMenuClick = (itemId: string) => {
    if (itemId === 'dashboard-v2') {
      navigate('/dashboard-v2');
      return;
    }

    if (memberData?.is_suspended && itemId !== 'dashboard') {
      // Show suspension popup for non-dashboard items
      const modal = document.createElement('div');
      modal.className = 'fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4';
      modal.innerHTML = `
        <div class="bg-slate-900/95 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-8 max-w-md w-full">
          <div class="text-center">
            <div class="w-16 h-16 bg-yellow-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg class="w-8 h-8 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h3 class="text-xl font-bold text-white mb-4">Account Suspended</h3>
            <div class="bg-slate-800/50 rounded-xl p-4 mb-6">
              <div class="text-sm text-slate-300 space-y-2">
                <div class="flex justify-between">
                  <span>Status:</span>
                  <span class="text-yellow-400 font-medium">Suspended</span>
                </div>
                <div class="flex justify-between">
                  <span>Reason:</span>
                  <span class="text-red-400 font-medium">${memberData?.suspension_reason || 'Subscription expired'}</span>
                </div>
                <div class="flex justify-between">
                  <span>Date:</span>
                  <span class="text-white font-medium">${memberData?.suspended_at ? new Date(memberData.suspended_at).toLocaleDateString() : 'N/A'}</span>
                </div>
              </div>
            </div>
            <p class="text-slate-400 mb-6">
              Your account has been suspended. Please contact support to renew your subscription and reactivate your account.
            </p>
            <div class="flex gap-4">
              <button onclick="this.closest('.fixed').remove()" class="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-3 px-6 rounded-xl font-medium transition-all duration-300">
                Close
              </button>
              <a href="https://t.me/kineticfx" target="_blank" class="flex-1 bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-300 hover:to-orange-400 text-black py-3 px-6 rounded-xl font-medium transition-all duration-300 text-center">
                Contact Support
              </a>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(modal);
      return;
    }
    
    onTabChange(itemId);
    
    // Auto-close sidebar on mobile after selection
    if (isMobile) {
      toggleSidebar();
    }
  };

  // Don't render sidebar if not expanded
  if (!isExpanded) return null;

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobile && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed left-0 top-0 h-full w-60 z-50 transition-all duration-300 ease-in-out ${
        isMobile ? 'translate-x-0' : 'translate-x-0'
      }`}>
        {/* Glass Background with Futuristic Effects */}
        <div className="relative h-full">
          {/* Main Glass Panel */}
          <div className="absolute inset-0 bg-gradient-to-br from-slate-900/95 via-slate-800/90 to-slate-900/95 backdrop-blur-xl border-r border-cyan-400/20 shadow-2xl">
            {/* Animated Border Glow */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-400/10 to-transparent animate-pulse" />
            
            {/* Futuristic Grid Pattern */}
            <div className="absolute inset-0 opacity-5">
              <div className="h-full w-full" style={{
                backgroundImage: `
                  linear-gradient(rgba(6, 182, 212, 0.1) 1px, transparent 1px),
                  linear-gradient(90deg, rgba(6, 182, 212, 0.1) 1px, transparent 1px)
                `,
                backgroundSize: '20px 20px'
              }} />
            </div>

            {/* Content */}
            <div className="relative h-full flex flex-col overflow-hidden">
              {/* Header */}
              <div className="p-6 border-b border-slate-700/30">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-xl flex items-center justify-center shadow-lg shadow-cyan-500/25">
                      <BarChart3 className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h1 className="text-lg font-bold text-white">Kinetic Family</h1>
                      <p className="text-xs text-cyan-400">Trading Dashboard</p>
                    </div>
                  </div>
                  
                  {/* Close Button */}
                  <button
                    onClick={toggleSidebar}
                    className="p-2 rounded-xl bg-slate-800/50 hover:bg-slate-700/50 text-cyan-400 hover:text-cyan-300 transition-all duration-300 hover:scale-110"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Account Selector */}
              {tradingAccounts.length > 0 && onAccountSelect && (
                <div className="p-4 border-b border-slate-700/30">
                  <label className="block text-xs font-medium text-slate-400 mb-2">
                    Akun Trading Aktif
                  </label>
                  <div className="relative">
                    <select
                      value={selectedAccountId}
                      onChange={(e) => onAccountSelect(e.target.value)}
                      className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl px-3 py-2 pr-8 text-white text-sm focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 appearance-none"
                    >
                      {tradingAccounts.map((account) => (
                        <option key={account.id} value={account.id}>
                          {account.account_name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  </div>
                  {selectedAccount && (
                    <div className="mt-2 text-xs text-slate-500">
                      {selectedAccount.broker} • ID: {selectedAccount.account_identifier}
                    </div>
                  )}
                </div>
              )}
              {/* Navigation Menu */}
              <div className="flex-1 p-4 space-y-2 overflow-y-auto sidebar-scroll">
                {menuSections.map((section) => (
                  <div key={section.title} className="mb-6">
                    {/* Section Header */}
                    <div className="px-3 mb-3">
                      <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        {section.title}
                      </h3>
                    </div>
                    
                    {/* Section Items */}
                    <div className="space-y-1">
                      {section.items.map((item) => {
                        const IconComponent = item.icon;
                        const isDisabled = memberData?.is_suspended && item.id !== 'dashboard';
                        const isActive = activeTab === item.id;
                        
                        return (
                          <button
                            key={item.id}
                            onClick={() => handleMenuClick(item.id)}
                            disabled={isDisabled}
                            className={`group relative w-full flex items-center gap-4 p-3 rounded-xl text-left transition-all duration-300 ${
                              isActive
                                ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/20 text-cyan-400 border border-cyan-500/30 shadow-lg shadow-cyan-500/10'
                                : isDisabled
                                ? 'text-slate-500 cursor-not-allowed opacity-50'
                                : 'text-slate-400 hover:text-white hover:bg-slate-800/30 hover:border-slate-600/30'
                            }`}
                            title={isDisabled ? 'Account suspended - Contact support to reactivate' : ''}
                          >
                            {/* Icon Background Glow */}
                            {isActive && (
                              <div className="absolute left-3 w-6 h-6 bg-cyan-400/20 rounded-lg blur-sm" />
                            )}
                            
                            <IconComponent className={`w-5 h-5 relative z-10 ${
                              isActive ? 'text-cyan-400' : ''
                            }`} />
                            
                            <span className="font-medium relative z-10">{item.label}</span>

                            {/* NEW Badge for Dashboard V2 */}
                            {item.id === 'dashboard-v2' && (
                              <span className="ml-auto px-2 py-0.5 bg-gradient-to-r from-blue-500 to-purple-600 text-white text-xs font-bold rounded-full animate-pulse">
                                NEW
                              </span>
                            )}

                            {/* Active Indicator */}
                            {isActive && item.id !== 'dashboard-v2' && (
                              <div className="absolute right-3 w-2 h-2 bg-cyan-400 rounded-full animate-pulse" />
                            )}

                            {/* Hover Effect */}
                            <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 to-blue-500/5 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* User Profile Section */}
              <div className="p-4 border-t border-slate-700/30 flex-shrink-0">
                {/* Account Status */}
                <div className="mb-4 p-3 rounded-xl bg-slate-800/30 border border-slate-700/30">
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${
                      memberData?.is_suspended ? 'bg-yellow-400' : 'bg-green-400'
                    } animate-pulse`} />
                    
                    <div>
                      <p className="text-white text-sm font-medium">
                        {memberData?.is_suspended ? 'Suspended' : 'Active'}
                      </p>
                      <p className="text-slate-500 text-xs">
                        {memberData?.member_type?.charAt(0).toUpperCase() + memberData?.member_type?.slice(1) || 'Regular'} Member
                      </p>
                    </div>
                  </div>
                  
                  {memberData?.is_suspended && (
                    <div className="mt-2 p-2 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                      <p className="text-yellow-400 text-xs font-medium">
                        Contact support to reactivate
                      </p>
                    </div>
                  )}
                </div>

                {/* User Info */}
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg">
                    <User className="w-5 h-5 text-white" />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium truncate">
                      {userEmail}
                    </p>
                    <p className="text-slate-400 text-xs">Member</p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="space-y-2">
                  <a
                    href="https://t.me/kineticfx"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-blue-500/20 to-cyan-500/20 text-blue-400 hover:from-blue-500/30 hover:to-cyan-500/30 transition-all duration-300 hover:scale-105 w-full"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span className="text-sm font-medium">Customer Support</span>
                  </a>
                  
                  <button
                    onClick={onLogout}
                    className="flex items-center gap-3 p-3 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-400 transition-all duration-300 hover:scale-105 w-full"
                  >
                    <LogOut className="w-4 h-4" />
                    <span className="text-sm font-medium">Logout</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Futuristic Edge Glow */}
          <div className="absolute top-0 right-0 w-px h-full bg-gradient-to-b from-transparent via-cyan-400/50 to-transparent" />
          
          {/* Corner Accents */}
          <div className="absolute top-4 right-4 w-3 h-3 border-t-2 border-r-2 border-cyan-400/30" />
          <div className="absolute bottom-4 right-4 w-3 h-3 border-b-2 border-r-2 border-cyan-400/30" />
        </div>
      </div>
    </>
  );
};

export default Sidebar;