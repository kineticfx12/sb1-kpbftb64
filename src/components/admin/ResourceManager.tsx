import React, { useState } from 'react';
import { Calendar, TrendingUp, BookOpen, Play, ArrowLeft, BarChart3, Brain, DollarSign, Briefcase } from 'lucide-react';
import WeeklyEditor from './WeeklyEditor';
import DailyEditor from './DailyEditor';
import ResearchEditor from './ResearchEditor';
import ModuleEditor from './ModuleEditor';
import ChartPatternEditor from './ChartPatternEditor';
import SmcEditor from './SmcEditor';
import FajarEditor from './FajarEditor';
import MrboobangEditor from './MrboobangEditor';
import MoneyRiskEditor from './MoneyRiskEditor';
import BusinessEditor from './BusinessEditor';

interface ResourceManagerProps {
  onBack: () => void;
}

type ResourceCategory = 'weekly' | 'daily' | 'research' | 'modules' | 'chart-patterns' | 'smc' | 'fajar' | 'mrboogang' | 'money-risk' | 'business';

const ResourceManager: React.FC<ResourceManagerProps> = ({ onBack }) => {
  const [activeCategory, setActiveCategory] = useState<ResourceCategory | null>(null);

  const categories = [
    {
      id: 'weekly' as ResourceCategory,
      title: 'Weekly Outlook',
      description: 'Buat dan kelola outlook mingguan untuk member',
      icon: Calendar,
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-500/10',
      borderColor: 'border-blue-500/20',
      count: 12 // This would be dynamic in real app
    },
    {
      id: 'daily' as ResourceCategory,
      title: 'Daily Outlook',
      description: 'Kelola analisis harian dan update market',
      icon: TrendingUp,
      color: 'from-green-500 to-green-600',
      bgColor: 'bg-green-500/10',
      borderColor: 'border-green-500/20',
      count: 45
    },
    {
      id: 'research' as ResourceCategory,
      title: 'Market Research',
      description: 'Riset mendalam dan analisis fundamental',
      icon: BookOpen,
      color: 'from-purple-500 to-purple-600',
      bgColor: 'bg-purple-500/10',
      borderColor: 'border-purple-500/20',
      count: 8
    },
    {
      id: 'modules' as ResourceCategory,
      title: 'Video Modules',
      description: 'Modul pembelajaran dan tutorial video',
      icon: Play,
      color: 'from-red-500 to-red-600',
      bgColor: 'bg-red-500/10',
      borderColor: 'border-red-500/20',
      count: 15
    },
    {
      id: 'chart-patterns' as ResourceCategory,
      title: 'Chart Pattern Module',
      description: 'Modul pembelajaran chart pattern dan analisis teknikal',
      icon: BarChart3,
      color: 'from-orange-500 to-orange-600',
      bgColor: 'bg-orange-500/10',
      borderColor: 'border-orange-500/20',
      count: 3
    },
    {
      id: 'smc' as ResourceCategory,
      title: 'SMC Module',
      description: 'Smart Money Concept dan institutional trading',
      icon: Brain,
      color: 'from-cyan-500 to-cyan-600',
      bgColor: 'bg-cyan-500/10',
      borderColor: 'border-cyan-500/20',
      count: 3
    },
    {
      id: 'fajar' as ResourceCategory,
      title: 'Fajar Modul & Analyst',
      description: 'Modul pembelajaran dan analisis dari Fajar',
      icon: Brain,
      color: 'from-indigo-500 to-indigo-600',
      bgColor: 'bg-indigo-500/10',
      borderColor: 'border-indigo-500/20',
      count: 0
    },
    {
      id: 'mrboogang' as ResourceCategory,
      title: 'Mrboogang Modul & Analyst',
      description: 'Analisis dan strategi dari Mrboogang',
      icon: BarChart3,
      color: 'from-emerald-500 to-emerald-600',
      bgColor: 'bg-emerald-500/10',
      borderColor: 'border-emerald-500/20',
      count: 0
    },
    {
      id: 'money-risk' as ResourceCategory,
      title: 'Money & Risk Management',
      description: 'Panduan manajemen modal dan risiko',
      icon: DollarSign,
      color: 'from-yellow-500 to-yellow-600',
      bgColor: 'bg-yellow-500/10',
      borderColor: 'border-yellow-500/20',
      count: 0
    },
    {
      id: 'business' as ResourceCategory,
      title: 'Business Management',
      description: 'Strategi bisnis dan pengembangan karir',
      icon: Briefcase,
      color: 'from-slate-500 to-slate-600',
      bgColor: 'bg-slate-500/10',
      borderColor: 'border-slate-500/20',
      count: 0
    }
  ];

  const renderEditor = () => {
    switch (activeCategory) {
      case 'weekly':
        return <WeeklyEditor onBack={() => setActiveCategory(null)} />;
      case 'daily':
        return <DailyEditor onBack={() => setActiveCategory(null)} />;
      case 'research':
        return <ResearchEditor onBack={() => setActiveCategory(null)} />;
      case 'modules':
        return <ModuleEditor onBack={() => setActiveCategory(null)} />;
      case 'chart-patterns':
        return <ChartPatternEditor onBack={() => setActiveCategory(null)} />;
      case 'smc':
        return <SmcEditor onBack={() => setActiveCategory(null)} />;
      case 'fajar':
        return <FajarEditor onBack={() => setActiveCategory(null)} />;
      case 'mrboogang':
        return <MrboobangEditor onBack={() => setActiveCategory(null)} />;
      case 'money-risk':
        return <MoneyRiskEditor onBack={() => setActiveCategory(null)} />;
      case 'business':
        return <BusinessEditor onBack={() => setActiveCategory(null)} />;
      default:
        return null;
    }
  };

  if (activeCategory) {
    return renderEditor();
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors duration-300"
        >
          <ArrowLeft className="w-5 h-5" />
          Kembali ke Dashboard
        </button>
        <div>
          <h1 className="text-3xl font-bold text-white">Resource Manager</h1>
          <p className="text-slate-400">Kelola semua konten resource untuk member area</p>
        </div>
      </div>

      {/* Category Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {categories.map((category, index) => {
          const IconComponent = category.icon;
          
          return (
            <div
              key={category.id}
              onClick={() => setActiveCategory(category.id)}
              className={`group ${category.bgColor} backdrop-blur-sm border ${category.borderColor} rounded-2xl p-8 cursor-pointer hover:border-opacity-60 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-cyan-500/20 animate-slide-up`}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div className={`w-16 h-16 bg-gradient-to-r ${category.color} rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                  <IconComponent className="w-8 h-8 text-white" />
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-white">{category.count}</div>
                  <div className="text-slate-400 text-sm">Items</div>
                </div>
              </div>
              
              {/* Content */}
              <div>
                <h3 className="text-2xl font-bold text-white mb-3 group-hover:text-cyan-100 transition-colors duration-300">
                  {category.title}
                </h3>
                <p className="text-slate-400 leading-relaxed group-hover:text-slate-300 transition-colors duration-300">
                  {category.description}
                </p>
              </div>

              {/* Action Indicator */}
              <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-700/30">
                <span className="text-slate-500 text-sm">Klik untuk kelola</span>
                <div className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center group-hover:bg-white/20 transition-colors duration-300">
                  <ArrowLeft className="w-4 h-4 text-white rotate-180 group-hover:translate-x-1 transition-transform duration-300" />
                </div>
              </div>

              {/* Hover glow line */}
              <div className={`absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r ${category.color} opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-b-2xl`}></div>
            </div>
          );
        })}
      </div>

      {/* Quick Stats */}
      <div className="bg-gradient-to-br from-slate-900/80 to-slate-800/60 backdrop-blur-sm border border-slate-600/40 rounded-2xl p-8 animate-slide-up" style={{ animationDelay: '0.4s' }}>
        <div className="text-center">
          <BarChart3 className="w-12 h-12 text-cyan-400 mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-white mb-4">Resource Statistics</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-10 gap-6">
            <div>
              <div className="text-3xl font-bold text-blue-400 mb-2">12</div>
              <div className="text-slate-400 text-sm">Weekly Outlooks</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-green-400 mb-2">45</div>
              <div className="text-slate-400 text-sm">Daily Outlooks</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-purple-400 mb-2">8</div>
              <div className="text-slate-400 text-sm">Research Papers</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-red-400 mb-2">15</div>
              <div className="text-slate-400 text-sm">Video Modules</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-orange-400 mb-2">3</div>
              <div className="text-slate-400 text-sm">Chart Patterns</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-cyan-400 mb-2">3</div>
              <div className="text-slate-400 text-sm">SMC Modules</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-indigo-400 mb-2">0</div>
              <div className="text-slate-400 text-sm">Fajar Modules</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-emerald-400 mb-2">0</div>
              <div className="text-slate-400 text-sm">Mrboogang Modules</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-yellow-400 mb-2">0</div>
              <div className="text-slate-400 text-sm">Money & Risk</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-slate-400 mb-2">0</div>
              <div className="text-slate-400 text-sm">Business Modules</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResourceManager;