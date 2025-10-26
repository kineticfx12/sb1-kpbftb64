import React, { useState, useEffect } from 'react';
import { Member, supabase } from '../../lib/supabase';
import { TrendingUp, TrendingDown, DollarSign, Activity, Target, PieChart as PieChartIcon, BarChart3, Clock } from 'lucide-react';
import WinLossChart from './WinLossChart';
import DailyPnLChart from './DailyPnLChart';
import MonthlyPerformanceChart from './MonthlyPerformanceChart';
import SymbolPerformanceChart from './SymbolPerformanceChart';
import TradeTypeDistributionChart from './TradeTypeDistributionChart';
import PipsDistributionChart from './PipsDistributionChart';
import HourlyPerformanceChart from './HourlyPerformanceChart';
import { statisticsServiceV2 } from '../../services/statisticsServiceV2';
import { useDataRefresh } from '../../contexts/DataRefreshContext';

interface DashboardOverviewV2Props {
  memberData: Member;
}

interface Stats {
  totalBalance: number;
  profitLoss: number;
  totalTrades: number;
  winRate: number;
}

const DashboardOverviewV2: React.FC<DashboardOverviewV2Props> = ({ memberData }) => {
  const [stats, setStats] = useState<Stats>({
    totalBalance: 0,
    profitLoss: 0,
    totalTrades: 0,
    winRate: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const { refreshTrigger } = useDataRefresh();

  useEffect(() => {
    console.log('[DashboardOverview] Loading statistics...');
    loadStatistics();
  }, [memberData, refreshTrigger]);

  const loadStatistics = async () => {
    try {
      setIsLoading(true);
      console.log('[DashboardOverviewV2] Using statisticsServiceV2 (Positions only)');
      const statistics = await statisticsServiceV2.calculateStatistics(memberData.id);
      setStats({
        totalBalance: statistics.totalBalance,
        profitLoss: statistics.profitLoss,
        totalTrades: statistics.totalTrades,
        winRate: statistics.winRate,
      });
    } catch (error) {
      console.error('Error loading statistics:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const statCards = [
    {
      label: 'Total Balance',
      value: `$${stats.totalBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      icon: DollarSign,
      gradient: 'from-blue-500 to-cyan-500',
      bgColor: 'bg-blue-50',
    },
    {
      label: 'Profit/Loss',
      value: `${stats.profitLoss >= 0 ? '+' : ''}$${Math.abs(stats.profitLoss).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      icon: stats.profitLoss >= 0 ? TrendingUp : TrendingDown,
      gradient: stats.profitLoss >= 0 ? 'from-green-500 to-emerald-500' : 'from-red-500 to-pink-500',
      bgColor: stats.profitLoss >= 0 ? 'bg-green-50' : 'bg-red-50',
      textColor: stats.profitLoss >= 0 ? 'text-green-600' : 'text-red-600',
    },
    {
      label: 'Total Trades',
      value: stats.totalTrades.toString(),
      icon: Activity,
      gradient: 'from-purple-500 to-pink-500',
      bgColor: 'bg-purple-50',
    },
    {
      label: 'Win Rate',
      value: `${stats.winRate.toFixed(1)}%`,
      icon: Target,
      gradient: 'from-orange-500 to-amber-500',
      bgColor: 'bg-orange-50',
    },
  ];

  return (
    <div className="space-y-4 sm:space-y-6 v2-animate-fade">
      <div className="mb-4 sm:mb-8">
        <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-slate-800 mb-1 sm:mb-2">
          Welcome back, {memberData.full_name || 'Trader'}
        </h1>
        <p className="text-sm sm:text-base text-slate-600">Here's your trading performance overview</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={index}
              className="v2-stat-card"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="flex flex-col sm:flex-row items-start sm:justify-between gap-2 sm:gap-0">
                <div className="flex-1 w-full">
                  <div className={`text-lg sm:text-xl md:text-2xl font-bold mb-1 ${stat.textColor || 'text-slate-800'}`}>
                    {stat.value}
                  </div>
                  <div className="text-xs sm:text-sm text-slate-600 font-medium">{stat.label}</div>
                </div>
                <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center shadow-lg flex-shrink-0`}>
                  <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <div className="v2-chart-container">
          <h3 className="text-base sm:text-lg font-semibold text-slate-800 mb-3 sm:mb-4 flex items-center gap-2">
            <PieChartIcon className="w-4 h-4 sm:w-5 sm:h-5" />
            Win vs Loss Distribution
          </h3>
          <WinLossChart winRate={stats.winRate} />
        </div>

        <div className="v2-chart-container">
          <h3 className="text-base sm:text-lg font-semibold text-slate-800 mb-3 sm:mb-4 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 sm:w-5 sm:h-5" />
            Daily P&L (Last 14 Days)
          </h3>
          <DailyPnLChart userId={memberData.id} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <div className="v2-chart-container">
          <h3 className="text-base sm:text-lg font-semibold text-slate-800 mb-3 sm:mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5" />
            Monthly Performance (Last 6 Months)
          </h3>
          <MonthlyPerformanceChart userId={memberData.id} />
        </div>

        <div className="v2-chart-container">
          <h3 className="text-base sm:text-lg font-semibold text-slate-800 mb-3 sm:mb-4 flex items-center gap-2">
            <Target className="w-4 h-4 sm:w-5 sm:h-5" />
            Symbol Performance (Top 5)
          </h3>
          <SymbolPerformanceChart userId={memberData.id} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <div className="v2-chart-container">
          <h3 className="text-base sm:text-lg font-semibold text-slate-800 mb-3 sm:mb-4 flex items-center gap-2">
            <Activity className="w-4 h-4 sm:w-5 sm:h-5" />
            Trade Type Distribution
          </h3>
          <TradeTypeDistributionChart userId={memberData.id} />
        </div>

        <div className="v2-chart-container">
          <h3 className="text-base sm:text-lg font-semibold text-slate-800 mb-3 sm:mb-4 flex items-center gap-2">
            <Target className="w-4 h-4 sm:w-5 sm:h-5" />
            Pips & KFP Distribution
          </h3>
          <PipsDistributionChart userId={memberData.id} />
        </div>
      </div>

      <div className="v2-chart-container">
        <h3 className="text-base sm:text-lg font-semibold text-slate-800 mb-3 sm:mb-4 flex items-center gap-2">
          <Clock className="w-4 h-4 sm:w-5 sm:h-5" />
          Hourly Performance (24 Hours)
        </h3>
        <HourlyPerformanceChart userId={memberData.id} />
      </div>

      <div className="v2-glass-card">
        <h3 className="text-base sm:text-lg font-semibold text-slate-800 mb-3 sm:mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4">
          <button className="v2-btn v2-btn-secondary flex items-center justify-center gap-2 text-xs sm:text-sm py-2 sm:py-2.5">
            <Activity className="w-3 h-3 sm:w-4 sm:h-4" />
            <span className="hidden sm:inline">New Trade</span>
            <span className="sm:hidden">Trade</span>
          </button>
          <button className="v2-btn v2-btn-secondary flex items-center justify-center gap-2 text-xs sm:text-sm py-2 sm:py-2.5">
            <TrendingUp className="w-3 h-3 sm:w-4 sm:h-4" />
            <span className="hidden sm:inline">View Statistics</span>
            <span className="sm:hidden">Stats</span>
          </button>
          <button className="v2-btn v2-btn-secondary flex items-center justify-center gap-2 text-xs sm:text-sm py-2 sm:py-2.5">
            <PieChartIcon className="w-3 h-3 sm:w-4 sm:h-4" />
            <span className="hidden sm:inline">Analysis</span>
            <span className="sm:hidden">Analysis</span>
          </button>
          <button className="v2-btn v2-btn-primary flex items-center justify-center gap-2 text-xs sm:text-sm py-2 sm:py-2.5">
            <Target className="w-3 h-3 sm:w-4 sm:h-4" />
            <span className="hidden sm:inline">Set Goals</span>
            <span className="sm:hidden">Goals</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default DashboardOverviewV2;
