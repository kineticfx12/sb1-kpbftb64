import React, { useState } from 'react';
import { authService, Member, journalService } from '../lib/supabase';
import AdminMemberManagement from './AdminMemberManagement';
import AdminResourceManagement from './AdminResourceManagement';
import AdminFeedbackManagement from './admin/AdminFeedbackManagement';
import AdminMembershipManagement from './admin/AdminMembershipManagement';
import AdminRewardsManagement from './admin/AdminRewardsManagement';
import AdminRedeemRequests from './admin/AdminRedeemRequests';
import AdminKFPEarningRules from './admin/AdminKFPEarningRules';
import AdminClaimRequests from './admin/AdminClaimRequests';
import AdminPayoutRequests from './admin/AdminPayoutRequests';
import AdminSidebar from './admin/AdminSidebar';
import '../styles/admin-glass.css';
import {
  Users,
  TrendingUp,
  DollarSign,
  Bell,
  Settings,
  LogOut,
  BarChart3,
  Shield,
  Activity,
  MessageSquare,
  Download,
  Calendar,
  FileText,
  Crown,
  Menu,
  X,
  Gift,
  Package,
  Award
} from 'lucide-react';
import { useEffect } from 'react';

interface AdminDashboardProps {
  onLogout: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ onLogout }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [realStats, setRealStats] = useState({
    totalMembers: 0,
    activeMembers: 0,
    totalTrades: 0,
    totalPnL: 0,
    newMembersToday: 0,
    activeTradesToday: 0,
    pendingApprovals: 0,
    unreadFeedback: 0
  });
  const [isLoadingStats, setIsLoadingStats] = useState(true);

  // Load real statistics from database
  useEffect(() => {
    loadRealStats();
  }, []);

  const loadRealStats = async () => {
    setIsLoadingStats(true);
    try {
      // Load members data
      const membersResult = await authService.getAllMembers();
      let totalMembers = 0;
      let activeMembers = 0;
      let pendingApprovals = 0;
      let newMembersToday = 0;

      if (membersResult.success && membersResult.members) {
        totalMembers = membersResult.members.length;
        activeMembers = membersResult.members.filter(m => m.is_active).length;
        pendingApprovals = membersResult.members.filter(m => !m.is_active).length;
        
        // Count new members today
        const today = new Date().toISOString().split('T')[0];
        newMembersToday = membersResult.members.filter(m => 
          m.registration_date.startsWith(today)
        ).length;
      }

      // Load journal entries for trading stats
      const journalResult = await journalService.getAllEntries();
      let totalTrades = 0;
      let totalPnL = 0;
      let activeTradesToday = 0;

      if (journalResult.success && journalResult.entries) {
        totalTrades = journalResult.entries.length;
        totalPnL = journalResult.entries.reduce((sum, entry) => sum + entry.pnl_dollar, 0);
        
        // Count trades today
        const today = new Date().toISOString().split('T')[0];
        activeTradesToday = journalResult.entries.filter(entry => 
          entry.date === today
        ).length;
      }

      setRealStats({
        totalMembers,
        activeMembers,
        totalTrades,
        totalPnL,
        newMembersToday,
        activeTradesToday,
        pendingApprovals,
        unreadFeedback: 0 // Will be loaded from feedback service
      });
    } catch (error) {
      console.error('Error loading real stats:', error);
    } finally {
      setIsLoadingStats(false);
    }
  };

  const recentActivities = [
    { user: 'Member Baru', action: 'Registrasi akun baru', time: '2 menit lalu' },
    { user: 'Pro Member', action: 'Menambah journal entry', time: '5 menit lalu' },
    { user: 'Advance Member', action: 'Download weekly outlook', time: '10 menit lalu' },
    { user: 'Priority Member', action: 'Akses SMC module', time: '15 menit lalu' },
    { user: 'Regular Member', action: 'Login ke dashboard', time: '20 menit lalu' }
  ];

  const menuItems = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'members', label: 'Member Management', icon: Users },
    { id: 'resources', label: 'Resource Management', icon: FileText },
    { id: 'feedback', label: 'Feedback / Masukan', icon: MessageSquare },
    { id: 'membership', label: 'Membership Manager', icon: Crown },
    { id: 'rewards', label: 'Rewards Catalog', icon: Gift },
    { id: 'redeem', label: 'Redeem Requests', icon: Package },
    { id: 'payout-requests', label: 'Payout Requests', icon: DollarSign },
    { id: 'claim-requests', label: 'Claim Rewards Requests', icon: Award },
    { id: 'kfp-rules', label: 'KFP Earning Rules', icon: Award }
  ];

  const stats = [
    {
      title: 'Total Members',
      value: isLoadingStats ? '...' : realStats.totalMembers.toLocaleString(),
      change: realStats.newMembersToday > 0 ? `+${realStats.newMembersToday} hari ini` : 'Tidak ada member baru',
      icon: Users,
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-500/10',
      borderColor: 'border-blue-500/20'
    },
    {
      title: 'Active Members',
      value: isLoadingStats ? '...' : realStats.activeMembers.toLocaleString(),
      change: realStats.pendingApprovals > 0 ? `${realStats.pendingApprovals} pending approval` : 'Semua member aktif',
      icon: TrendingUp,
      color: 'from-green-500 to-green-600',
      bgColor: 'bg-green-500/10',
      borderColor: 'border-green-500/20'
    },
    {
      title: 'Total Trades',
      value: isLoadingStats ? '...' : realStats.totalTrades.toLocaleString(),
      change: realStats.activeTradesToday > 0 ? `+${realStats.activeTradesToday} hari ini` : 'Tidak ada trade hari ini',
      icon: BarChart3,
      color: 'from-purple-500 to-purple-600',
      bgColor: 'bg-purple-500/10',
      borderColor: 'border-purple-500/20'
    },
    {
      title: 'Total P&L',
      value: isLoadingStats ? '...' : `$${realStats.totalPnL.toFixed(2)}`,
      change: realStats.totalPnL >= 0 ? '+Profit' : 'Loss',
      icon: DollarSign,
      color: 'from-yellow-500 to-yellow-600',
      bgColor: 'bg-yellow-500/10',
      borderColor: 'border-yellow-500/20'
    }
  ];
  const renderContent = () => {
    switch (activeTab) {
      case 'members':
        return (
          <AdminMemberManagement />
        );
      case 'resources':
        return (
          <AdminResourceManagement />
        );
      case 'feedback':
        return (
          <AdminFeedbackManagement />
        );
      case 'membership':
        return (
          <AdminMembershipManagement />
        );
      case 'rewards':
        return (
          <AdminRewardsManagement />
        );
      case 'redeem':
        return (
          <AdminRedeemRequests />
        );
      case 'kfp-rules':
        return (
          <AdminKFPEarningRules />
        );
      case 'claim-requests':
        return (
          <AdminClaimRequests />
        );
      case 'payout-requests':
        return (
          <AdminPayoutRequests />
        );
      default:
        return (
          <>
            {/* Glass Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 admin-animate-fade">
              {stats.map((stat, index) => {
                const IconComponent = stat.icon;
                return (
                  <div
                    key={index}
                    className="admin-stat-card"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className={`w-14 h-14 bg-gradient-to-r ${stat.color} rounded-xl flex items-center justify-center shadow-lg`}>
                        <IconComponent className="w-7 h-7 text-white" />
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-slate-800">
                          {stat.value}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-base font-semibold text-slate-800">
                        {stat.title}
                      </h3>
                      <p className="text-slate-600 text-sm">
                        {stat.change}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Glass Main Dashboard Content */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Activities */}
              <div className="admin-glass-card admin-animate-slide">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-slate-800 flex items-center gap-3">
                    <Activity className="w-6 h-6 text-blue-600" />
                    Recent Activities
                  </h2>
                  <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                </div>
                <div className="space-y-3">
                  {recentActivities.map((activity, index) => (
                    <div key={index} className="group flex items-center gap-3 p-3 bg-white/30 hover:bg-white/50 rounded-xl border border-white/40 transition-all duration-300">
                      <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center shadow-md">
                        <Activity className="w-5 h-5 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-slate-800 font-semibold text-sm truncate">{activity.user}</p>
                        <p className="text-slate-600 text-xs">{activity.action}</p>
                      </div>
                      <span className="admin-badge admin-badge-info text-xs">{activity.time}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="admin-glass-card admin-animate-slide" style={{ animationDelay: '0.2s' }}>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-slate-800 flex items-center gap-3">
                    <Settings className="w-6 h-6 text-blue-600" />
                    Quick Actions
                  </h2>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => setActiveTab('members')}
                    className="admin-btn admin-btn-primary text-white p-5 rounded-xl transition-all duration-300 hover:scale-105 flex flex-col items-center gap-3"
                  >
                    <Users className="w-8 h-8" />
                    <span className="text-sm font-semibold">Manage Members</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('resources')}
                    className="admin-btn admin-btn-success text-white p-5 rounded-xl transition-all duration-300 hover:scale-105 flex flex-col items-center gap-3"
                  >
                    <FileText className="w-8 h-8" />
                    <span className="text-sm font-semibold">Manage Resources</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('feedback')}
                    className="admin-btn admin-btn-primary text-white p-5 rounded-xl transition-all duration-300 hover:scale-105 flex flex-col items-center gap-3" style={{background: 'linear-gradient(135deg, #7BC4C4 0%, #6AB0B0 100%)'}}
                  >
                    <MessageSquare className="w-8 h-8" />
                    <span className="text-sm font-semibold">View Feedback</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('membership')}
                    className="admin-btn text-white p-5 rounded-xl transition-all duration-300 hover:scale-105 flex flex-col items-center gap-3" style={{background: 'linear-gradient(135deg, #F5C26B 0%, #E5B25B 100)', boxShadow: '0 4px 12px rgba(245, 194, 107, 0.3)'}}
                  >
                    <Crown className="w-8 h-8" />
                    <span className="text-sm font-semibold">Membership</span>
                  </button>
                </div>
              </div>
            </div>

            {/* System Performance */}
            <div className="admin-glass-card admin-animate-fade" style={{ animationDelay: '0.4s' }}>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-slate-800 flex items-center gap-3">
                  <BarChart3 className="w-6 h-6 text-blue-600" />
                  System Performance
                </h2>
                <button
                  onClick={loadRealStats}
                  disabled={isLoadingStats}
                  className="admin-btn admin-btn-secondary px-4 py-2 text-sm flex items-center gap-2"
                >
                  <Calendar className={`w-4 h-4 ${isLoadingStats ? 'animate-spin' : ''}`} />
                  Refresh
                </button>
              </div>
              
              {isLoadingStats ? (
                <div className="h-48 bg-white/20 rounded-xl flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                    <p className="text-slate-600 text-sm">Loading real-time data...</p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white/30 rounded-xl p-4 border border-white/40">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600 mb-1">{((realStats.activeMembers / Math.max(realStats.totalMembers, 1)) * 100).toFixed(1)}%</div>
                      <div className="text-slate-600 text-xs font-medium">Member Aktif</div>
                    </div>
                  </div>
                  <div className="bg-white/30 rounded-xl p-4 border border-white/40">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600 mb-1">{realStats.activeTradesToday}</div>
                      <div className="text-slate-600 text-xs font-medium">Trades Hari Ini</div>
                    </div>
                  </div>
                  <div className="bg-white/30 rounded-xl p-4 border border-white/40">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-yellow-600 mb-1">{realStats.pendingApprovals}</div>
                      <div className="text-slate-600 text-xs font-medium">Pending Approval</div>
                    </div>
                  </div>
                  <div className="bg-white/30 rounded-xl p-4 border border-white/40">
                    <div className="text-center">
                      <div className={`text-2xl font-bold mb-1 ${realStats.totalPnL >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        ${realStats.totalPnL >= 0 ? '+' : ''}${realStats.totalPnL.toFixed(0)}
                      </div>
                      <div className="text-slate-600 text-xs font-medium">Total P&L</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </>
        );
    }
  };

  return (
    <div className="min-h-screen admin-glass-bg relative">
      {/* Background Pattern */}
      <div className="fixed inset-0 opacity-5 pointer-events-none">
        <div className="h-full w-full" style={{
          backgroundImage: `linear-gradient(rgba(79, 157, 222, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(79, 157, 222, 0.1) 1px, transparent 1px)`,
          backgroundSize: '30px 30px'
        }} />
      </div>
      
      {/* Glass Header */}
      <header className="admin-glass-header sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              {/* Hamburger Menu Button */}
              <button
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                className="p-3 admin-btn-secondary rounded-xl transition-all duration-300 hover:scale-110"
              >
                {sidebarCollapsed ? <Menu className="w-6 h-6" /> : <X className="w-6 h-6" />}
              </button>
              
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center shadow-lg">
                  <Shield className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-black text-slate-800">Admin Dashboard</h1>
                  <p className="text-blue-600 text-sm font-medium">Kinetic Family Control Center</p>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-3 admin-badge admin-badge-success rounded-full px-4 py-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium">System Online</span>
              </div>
              <button
                onClick={onLogout}
                className="flex items-center gap-3 admin-btn admin-btn-danger"
              >
                <LogOut className="w-5 h-5" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Enhanced Sidebar */}
        <AdminSidebar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          isCollapsed={sidebarCollapsed}
          menuItems={menuItems}
        />

        {/* Main Content */}
        <div className={`flex-1 transition-all duration-300 ${sidebarCollapsed ? 'ml-0' : 'ml-80'} p-8`}>
          <div className="max-w-7xl mx-auto space-y-8">
            {renderContent()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;