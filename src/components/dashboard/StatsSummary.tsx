import React from 'react';
import { TrendingUp, TrendingDown, DollarSign, BarChart3, Calendar, Target, Award, Activity } from 'lucide-react';
import { DashboardStats, dashboardUtils } from '../../utils/dashboardUtils';

interface StatsSummaryProps {
  stats: DashboardStats;
  isLoading?: boolean;
}

const StatsSummary: React.FC<StatsSummaryProps> = ({ stats, isLoading = false }) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[...Array(4)].map((_, index) => (
          <div key={index} className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6 animate-pulse">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-slate-700 rounded-xl"></div>
              <div className="flex-1">
                <div className="h-4 bg-slate-700 rounded mb-2"></div>
                <div className="h-6 bg-slate-700 rounded mb-1"></div>
                <div className="h-3 bg-slate-700 rounded"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  const mainStats = [
    {
      title: 'Total P&L',
      value: dashboardUtils.formatCurrency(stats.totalPnL),
      change: stats.totalPnL >= 0 ? '+15.3%' : '-8.2%',
      icon: DollarSign,
      color: 'from-cyan-500 to-cyan-600',
      textColor: stats.totalPnL >= 0 ? 'text-green-400' : 'text-red-400',
      bgColor: stats.totalPnL >= 0 ? 'bg-green-500/10' : 'bg-red-500/10',
      borderColor: stats.totalPnL >= 0 ? 'border-green-500/20' : 'border-red-500/20',
      subtitle: `${stats.totalTrades} total trades`
    },
    {
      title: 'Win Rate',
      value: dashboardUtils.formatPercentage(stats.winRate),
      change: '+8.2%',
      icon: TrendingUp,
      color: 'from-green-500 to-green-600',
      textColor: 'text-green-400',
      bgColor: 'bg-green-500/10',
      borderColor: 'border-green-500/20',
      subtitle: `${stats.winningTrades}W / ${stats.losingTrades}L`
    },
    {
      title: 'Profit Factor',
      value: stats.profitFactor.toFixed(2),
      change: '+12.1%',
      icon: Target,
      color: 'from-purple-500 to-purple-600',
      textColor: 'text-purple-400',
      bgColor: 'bg-purple-500/10',
      borderColor: 'border-purple-500/20',
      subtitle: 'Risk efficiency'
    },
    {
      title: 'Current Balance',
      value: dashboardUtils.formatCurrency(stats.currentBalance),
      change: '+5.7%',
      icon: Activity,
      color: 'from-blue-500 to-blue-600',
      textColor: 'text-blue-400',
      bgColor: 'bg-blue-500/10',
      borderColor: 'border-blue-500/20',
      subtitle: 'Latest balance'
    }
  ];

  const performanceStats = [
    {
      title: 'Best Month',
      value: dashboardUtils.formatCurrency(stats.bestMonth),
      icon: Award,
      color: 'from-green-500 to-green-600',
      description: 'Performa bulanan terbaik'
    },
    {
      title: 'Avg Win Trade',
      value: dashboardUtils.formatCurrency(stats.avgWinningTrade),
      icon: TrendingUp,
      color: 'from-blue-500 to-blue-600',
      description: 'Rata-rata profit per trade'
    },
    {
      title: 'Largest Win',
      value: dashboardUtils.formatCurrency(stats.largestWin),
      icon: Target,
      color: 'from-cyan-500 to-cyan-600',
      description: 'Trade terbesar yang profit'
    },
    {
      title: 'Max Drawdown',
      value: dashboardUtils.formatCurrency(stats.maxDrawdown),
      icon: TrendingDown,
      color: 'from-red-500 to-red-600',
      description: 'Penurunan maksimum'
    }
  ];

  return (
    <div className="space-y-8">
      {/* Main Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {mainStats.map((stat, index) => {
          const IconComponent = stat.icon;
          const performanceStatus = dashboardUtils.getPerformanceStatus(
            stat.title === 'Total P&L' ? stats.totalPnL :
            stat.title === 'Win Rate' ? stats.winRate :
            stat.title === 'Profit Factor' ? stats.profitFactor : 0,
            stat.title === 'Total P&L' ? 'pnl' :
            stat.title === 'Win Rate' ? 'winrate' : 'profitfactor'
          );
          
          return (
            <div
              key={index}
              className={`group ${stat.bgColor} backdrop-blur-sm border ${stat.borderColor} rounded-2xl p-6 hover:border-opacity-50 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-cyan-500/20 animate-slide-up`}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 bg-gradient-to-r ${stat.color} rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                  <IconComponent className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <p className="text-slate-400 text-sm font-medium">{stat.title}</p>
                  <p className={`text-2xl font-bold ${stat.textColor} mb-1`}>
                    {stat.value}
                  </p>
                  <div className="flex items-center justify-between">
                    <p className="text-slate-500 text-xs">{stat.subtitle}</p>
                    <span className="text-green-400 text-xs font-medium">{stat.change}</span>
                  </div>
                </div>
              </div>
              
              {/* Performance indicator */}
              <div className="mt-4 pt-3 border-t border-slate-700/30">
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-medium ${performanceStatus.color}`}>
                    {performanceStatus.message}
                  </span>
                  <div className="w-16 h-1 bg-slate-700 rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-500 ${
                        performanceStatus.status === 'excellent' ? 'bg-green-500' :
                        performanceStatus.status === 'good' ? 'bg-yellow-500' :
                        performanceStatus.status === 'average' ? 'bg-orange-500' : 'bg-red-500'
                      }`}
                      style={{ 
                        width: `${
                          performanceStatus.status === 'excellent' ? '100%' :
                          performanceStatus.status === 'good' ? '75%' :
                          performanceStatus.status === 'average' ? '50%' : '25%'
                        }` 
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Performance Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {performanceStats.map((stat, index) => {
          const IconComponent = stat.icon;
          
          return (
            <div
              key={index}
              className={`bg-gradient-to-br ${stat.color}/10 backdrop-blur-sm border border-slate-600/40 rounded-2xl p-6 hover:border-opacity-60 transition-all duration-300 hover:scale-105 animate-slide-up`}
              style={{ animationDelay: `${(index + 4) * 0.1}s` }}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className={`w-10 h-10 bg-gradient-to-r ${stat.color} rounded-xl flex items-center justify-center shadow-lg`}>
                  <IconComponent className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-white font-medium text-sm">{stat.title}</h3>
                  <p className="text-2xl font-bold text-white">{stat.value}</p>
                </div>
              </div>
              <p className="text-slate-400 text-sm">{stat.description}</p>
            </div>
          );
        })}
      </div>

      {/* Additional Insights */}
      <div className="bg-gradient-to-br from-slate-900/80 to-slate-800/60 backdrop-blur-sm border border-slate-600/40 rounded-2xl p-6 animate-slide-up" style={{ animationDelay: '0.8s' }}>
        <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-cyan-400" />
          Trading Insights
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <div className="flex justify-between items-center py-3 border-b border-slate-700/30">
              <span className="text-slate-400">Consecutive Wins</span>
              <span className="text-green-400 font-bold">{stats.consecutiveWins} trades</span>
            </div>
            <div className="flex justify-between items-center py-3 border-b border-slate-700/30">
              <span className="text-slate-400">Consecutive Losses</span>
              <span className="text-red-400 font-bold">{stats.consecutiveLosses} trades</span>
            </div>
            <div className="flex justify-between items-center py-3 border-b border-slate-700/30">
              <span className="text-slate-400">Total Pips</span>
              <span className={`font-bold ${stats.totalPips >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {stats.totalPips > 0 ? '+' : ''}{stats.totalPips.toFixed(1)}
              </span>
            </div>
          </div>
          <div className="space-y-4">
            <div className="flex justify-between items-center py-3 border-b border-slate-700/30">
              <span className="text-slate-400">Largest Win</span>
              <span className="text-green-400 font-bold">{dashboardUtils.formatCurrency(stats.largestWin)}</span>
            </div>
            <div className="flex justify-between items-center py-3 border-b border-slate-700/30">
              <span className="text-slate-400">Largest Loss</span>
              <span className="text-red-400 font-bold">-{dashboardUtils.formatCurrency(stats.largestLoss)}</span>
            </div>
            <div className="flex justify-between items-center py-3 border-b border-slate-700/30">
              <span className="text-slate-400">Best Day</span>
              <span className="text-green-400 font-bold">{dashboardUtils.formatCurrency(stats.bestDay)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatsSummary;