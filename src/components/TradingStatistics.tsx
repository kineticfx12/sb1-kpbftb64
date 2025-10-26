import React, { useState } from 'react';
import { BarChart3, TrendingUp, PieChart, FileText, Activity } from 'lucide-react';
import OverviewDashboard from './statistics/OverviewDashboard';
import PerformanceCharts from './statistics/PerformanceCharts';
import WinLossCharts from './statistics/WinLossCharts';
import ReportsCharts from './statistics/ReportsCharts';

interface TradingStatisticsProps {
  selectedAccountId: string;
}

type StatisticsTab = 'overview' | 'performance' | 'winloss' | 'reports';

const TradingStatistics: React.FC<TradingStatisticsProps> = ({ selectedAccountId }) => {
  const [activeTab, setActiveTab] = useState<StatisticsTab>('overview');

  const tabs = [
    {
      id: 'overview' as StatisticsTab,
      label: 'Dashboard',
      icon: BarChart3,
      description: 'Ringkasan performa trading'
    },
    {
      id: 'performance' as StatisticsTab,
      label: 'Performance',
      icon: TrendingUp,
      description: 'Grafik P&L dan kalender'
    },
    {
      id: 'winloss' as StatisticsTab,
      label: 'Win/Loss',
      icon: PieChart,
      description: 'Analisis win vs loss'
    },
    {
      id: 'reports' as StatisticsTab,
      label: 'Reports',
      icon: FileText,
      description: 'Laporan harian detail'
    }
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return <OverviewDashboard selectedAccountId={selectedAccountId} />;
      case 'performance':
        return <PerformanceCharts selectedAccountId={selectedAccountId} />;
      case 'winloss':
        return <WinLossCharts selectedAccountId={selectedAccountId} />;
      case 'reports':
        return <ReportsCharts selectedAccountId={selectedAccountId} />;
      default:
        return <OverviewDashboard selectedAccountId={selectedAccountId} />;
    }
  };

  if (!selectedAccountId) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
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
      <div className="text-center">
        <h1 className="text-4xl font-bold text-white mb-2">Trading Statistics</h1>
        <p className="text-slate-400 text-lg">Analisis komprehensif performa trading Anda</p>
      </div>

      {/* Tab Navigation */}
      <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-2">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {tabs.map((tab) => {
            const IconComponent = tab.icon;
            const isActive = activeTab === tab.id;
            
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`group relative flex flex-col items-center gap-3 p-4 rounded-xl transition-all duration-300 ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/20 text-cyan-400 border border-cyan-500/30 shadow-lg shadow-cyan-500/10'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                }`}
              >
                {/* Icon with background glow for active tab */}
                <div className={`relative ${isActive ? 'animate-pulse' : ''}`}>
                  {isActive && (
                    <div className="absolute inset-0 bg-cyan-400/20 rounded-lg blur-sm" />
                  )}
                  <IconComponent className={`w-6 h-6 relative z-10 ${
                    isActive ? 'text-cyan-400' : 'group-hover:text-white'
                  } transition-colors duration-300`} />
                </div>
                
                <div className="text-center">
                  <span className="font-semibold text-sm">{tab.label}</span>
                  <p className="text-xs opacity-80 mt-1 hidden md:block">{tab.description}</p>
                </div>

                {/* Active indicator */}
                {isActive && (
                  <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-8 h-1 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full" />
                )}

                {/* Hover effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 to-blue-500/5 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Content Area */}
      <div className="min-h-[600px]">
        {renderContent()}
      </div>

      {/* Footer Info */}
      <div className="text-center text-slate-500 text-sm">
        <p>Data diperbarui secara real-time dari Journal Trading • Last updated: {new Date().toLocaleString('id-ID')}</p>
      </div>
    </div>
  );
};

export default TradingStatistics;