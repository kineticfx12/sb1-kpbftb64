import React from 'react';
import { TrendingUp, DollarSign, BarChart3, Calendar, Users, Award } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string;
  change: string;
  icon: React.ComponentType<any>;
  color: string;
}

const StatsCard: React.FC<StatsCardProps> = ({ title, value, change, icon: IconComponent, color }) => (
  <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6 hover:bg-slate-800/60 transition-all duration-300">
    <div className="flex items-center justify-between mb-4">
      <div className={`w-12 h-12 bg-gradient-to-r ${color} rounded-xl flex items-center justify-center`}>
        <IconComponent className="w-6 h-6 text-white" />
      </div>
      <span className="text-green-400 text-sm font-medium">{change}</span>
    </div>
    <h3 className="text-2xl font-bold text-white mb-1">{value}</h3>
    <p className="text-slate-400 text-sm">{title}</p>
  </div>
);

const DashboardStats: React.FC = () => {
  const stats = [
    {
      title: 'Total Trades',
      value: '156',
      change: '+12.5%',
      icon: BarChart3,
      color: 'from-blue-500 to-blue-600'
    },
    {
      title: 'Win Rate',
      value: '73.2%',
      change: '+8.2%',
      icon: TrendingUp,
      color: 'from-green-500 to-green-600'
    },
    {
      title: 'Total P&L',
      value: '$2,456',
      change: '+15.3%',
      icon: DollarSign,
      color: 'from-yellow-500 to-yellow-600'
    },
    {
      title: 'This Month',
      value: '$456',
      change: '+2.1%',
      icon: Calendar,
      color: 'from-purple-500 to-purple-600'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {stats.map((stat, index) => (
        <StatsCard key={index} {...stat} />
      ))}
    </div>
  );
};

export default DashboardStats;