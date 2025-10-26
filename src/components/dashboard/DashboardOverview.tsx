import React, { useState, useEffect } from 'react';
import { BarChart3, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { journalService, JournalEntry, Member } from '../../lib/supabase';
import { dashboardUtils, DashboardStats } from '../../utils/dashboardUtils';
import StatsSummary from './StatsSummary';
import RecentTrades from './RecentTrades';
import PnLCharts from './PnLCharts';
import MembershipStatusCard from './MembershipStatusCard';

interface DashboardOverviewProps {
  selectedAccountId?: string;
  memberData?: Member | null;
}

const DashboardOverview: React.FC<DashboardOverviewProps> = ({ selectedAccountId = '', memberData = null }) => {
  const navigate = useNavigate();
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats>({
    totalPnL: 0,
    totalTrades: 0,
    winRate: 0,
    profitFactor: 0,
    avgWinningTrade: 0,
    avgLosingTrade: 0,
    bestMonth: 0,
    worstMonth: 0,
    avgMonthlyPnL: 0,
    totalPips: 0,
    winningTrades: 0,
    losingTrades: 0,
    maxDrawdown: 0,
    currentBalance: 0,
    bestDay: 0,
    worstDay: 0,
    consecutiveWins: 0,
    consecutiveLosses: 0,
    largestWin: 0,
    largestLoss: 0
  });

  // Load trading data
  useEffect(() => {
    if (selectedAccountId) {
      loadTradingData();
    }
  }, [selectedAccountId]);

  const loadTradingData = async () => {
    if (!selectedAccountId) return;
    
    setIsLoading(true);
    try {
      const result = await journalService.getAccountEntries(selectedAccountId);
      
      if (result.success && result.entries) {
        setEntries(result.entries);
        const calculatedStats = dashboardUtils.calculateDashboardStats(result.entries);
        setStats(calculatedStats);
      }
    } catch (error) {
      console.error('Error loading trading data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Process data for components
  const recentTrades = dashboardUtils.processRecentTrades(entries, 10);
  const cumulativeData = dashboardUtils.processCumulativePnLData(entries);
  const calendarData = dashboardUtils.processCalendarData(entries);

  if (!selectedAccountId) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center animate-fade-in">
          <BarChart3 className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400 text-lg mb-2">Pilih akun trading terlebih dahulu</p>
          <p className="text-slate-500">Gunakan dropdown di sidebar untuk memilih akun</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 p-4 md:p-6">
      {/* Header */}
      <div className="text-center animate-fade-in">
        <h1 className="text-4xl font-bold text-white mb-2">Dashboard Overview</h1>
        <p className="text-slate-400 text-lg">Selamat datang! Berikut ringkasan performa trading Anda</p>
      </div>

      {/* Membership Status Card */}
      {memberData && (
        <MembershipStatusCard member={memberData} />
      )}

      {/* Dashboard V2 Access Button for Priority Members */}
      {memberData && (memberData.member_type === 'priority' || memberData.member_type === 'admin') && (
        <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 backdrop-blur-sm border border-blue-400/30 rounded-2xl p-6 animate-fade-in">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white mb-1">Dashboard V2 - Priority Access</h3>
                <p className="text-slate-400 text-sm">Experience the new clean, modern dashboard with enhanced features</p>
              </div>
            </div>
            <button
              onClick={() => navigate('/dashboard-v2')}
              className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300 hover:scale-105 flex items-center gap-2 shadow-lg"
            >
              <Sparkles className="w-4 h-4" />
              Masuk ke Dashboard V2
            </button>
          </div>
        </div>
      )}

      {/* Stats Summary - Bagian Atas */}
      <StatsSummary stats={stats} isLoading={isLoading} />

      {/* Recent Trades - Bagian Tengah */}
      <RecentTrades trades={recentTrades} isLoading={isLoading} />

      {/* P&L Charts - Bagian Bawah */}
      <PnLCharts 
        selectedAccountId={selectedAccountId}
        isLoading={isLoading}
      />

      {/* No Data State */}
      {!isLoading && entries.length === 0 && (
        <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-12 text-center animate-slide-up">
          <BarChart3 className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">Belum ada data trading</h3>
          <p className="text-slate-400 mb-6">Mulai dengan menambahkan entry trading pertama Anda</p>
          <button
            onClick={() => window.location.hash = 'journal'}
            className="bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300 hover:scale-105"
          >
            Tambah Entry Trading
          </button>
        </div>
      )}

      {/* Footer Info */}
      <div className="text-center text-slate-500 text-sm animate-fade-in">
        <p>Data diperbarui secara real-time dari Journal Trading • Last updated: {new Date().toLocaleString('id-ID')}</p>
      </div>
    </div>
  );
};

export default DashboardOverview;