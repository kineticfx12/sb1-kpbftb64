import React, { useState } from 'react';
import { FileText, Calendar, TrendingUp, BookOpen, Play, ChevronRight, Sparkles, BarChart3, Brain, DollarSign, Briefcase } from 'lucide-react';
import WeeklyOutlookPage from './WeeklyOutlookPage';
import DailyOutlookPage from './DailyOutlookPage';
import MarketResearchPage from './MarketResearchPage';
import ModulesPage from './ModulesPage';
import ChartPatternPage from './ChartPatternPage';
import SmcPage from './SmcPage';
import FajarPage from './FajarPage';
import MrboobangPage from './MrboobangPage';
import MoneyRiskPage from './MoneyRiskPage';
import BusinessPage from './BusinessPage';

interface ResourceMenuProps {
  memberType?: string;
}

const ResourceMenu: React.FC<ResourceMenuProps> = ({ memberType = 'regular' }) => {
  const [activeTab, setActiveTab] = useState<'menu' | 'weekly' | 'daily' | 'research' | 'modules' | 'chart-patterns' | 'smc' | 'fajar' | 'mrboogang' | 'money-risk' | 'business'>('menu');

  const resourceMenuItems = [
    {
      id: 'weekly' as const,
      title: 'Weekly Outlook',
      description: 'Analisis dan outlook mingguan untuk trading strategy dengan prediksi market mendalam',
      icon: Calendar,
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-500/10',
      borderColor: 'border-blue-500/20',
      hoverColor: 'hover:shadow-blue-500/25'
    },
    {
      id: 'daily' as const,
      title: 'Daily Outlook',
      description: 'Outlook harian dan analisis market terkini untuk sesi trading hari ini',
      icon: TrendingUp,
      color: 'from-green-500 to-green-600',
      bgColor: 'bg-green-500/10',
      borderColor: 'border-green-500/20',
      hoverColor: 'hover:shadow-green-500/25'
    },
    {
      id: 'research' as const,
      title: 'Market Research',
      description: 'Riset mendalam tentang kondisi pasar dan analisis fundamental terlengkap',
      icon: BookOpen,
      color: 'from-purple-500 to-purple-600',
      bgColor: 'bg-purple-500/10',
      borderColor: 'border-purple-500/20',
      hoverColor: 'hover:shadow-purple-500/25'
    },
    {
      id: 'modules' as const,
      title: 'Video Modules',
      description: 'Modul pembelajaran trading dalam bentuk video tutorial eksklusif',
      icon: Play,
      color: 'from-red-500 to-red-600',
      bgColor: 'bg-red-500/10',
      borderColor: 'border-red-500/20',
      hoverColor: 'hover:shadow-red-500/25'
    },
    {
      id: 'chart-patterns' as const,
      title: 'Chart Pattern Module',
      description: 'Pelajari chart pattern dan analisis teknikal untuk trading yang lebih akurat',
      icon: BarChart3,
      color: 'from-orange-500 to-orange-600',
      bgColor: 'bg-orange-500/10',
      borderColor: 'border-orange-500/20',
      hoverColor: 'hover:shadow-orange-500/25'
    },
    {
      id: 'smc' as const,
      title: 'SMC Module',
      description: 'Smart Money Concept dan cara mengikuti jejak institutional traders',
      icon: Brain,
      color: 'from-cyan-500 to-cyan-600',
      bgColor: 'bg-cyan-500/10',
      borderColor: 'border-cyan-500/20',
      hoverColor: 'hover:shadow-cyan-500/25'
    },
    {
      id: 'fajar' as const,
      title: 'Fajar Modul & Analyst',
      description: 'Modul pembelajaran dan analisis trading dari Fajar dengan strategi teruji',
      icon: Brain,
      color: 'from-indigo-500 to-indigo-600',
      bgColor: 'bg-indigo-500/10',
      borderColor: 'border-indigo-500/20',
      hoverColor: 'hover:shadow-indigo-500/25'
    },
    {
      id: 'mrboogang' as const,
      title: 'Mrboogang Modul & Analyst',
      description: 'Analisis mendalam dan strategi trading dari Mrboogang untuk profit konsisten',
      icon: BarChart3,
      color: 'from-emerald-500 to-emerald-600',
      bgColor: 'bg-emerald-500/10',
      borderColor: 'border-emerald-500/20',
      hoverColor: 'hover:shadow-emerald-500/25'
    },
    {
      id: 'money-risk' as const,
      title: 'Money & Risk Management',
      description: 'Panduan lengkap manajemen modal dan risiko untuk trading yang sustainable',
      icon: DollarSign,
      color: 'from-yellow-500 to-yellow-600',
      bgColor: 'bg-yellow-500/10',
      borderColor: 'border-yellow-500/20',
      hoverColor: 'hover:shadow-yellow-500/25'
    },
    {
      id: 'business' as const,
      title: 'Business Management',
      description: 'Strategi bisnis trading dan pengembangan karir sebagai trader profesional',
      icon: Briefcase,
      color: 'from-slate-500 to-slate-600',
      bgColor: 'bg-slate-500/10',
      borderColor: 'border-slate-500/20',
      hoverColor: 'hover:shadow-slate-500/25'
    }
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'weekly':
        return <WeeklyOutlookPage onBack={() => setActiveTab('menu')} memberType={memberType} />;
      case 'daily':
        return <DailyOutlookPage onBack={() => setActiveTab('menu')} memberType={memberType} />;
      case 'research':
        return <MarketResearchPage onBack={() => setActiveTab('menu')} memberType={memberType} />;
      case 'modules':
        return <ModulesPage onBack={() => setActiveTab('menu')} memberType={memberType} />;
      case 'chart-patterns':
        return <ChartPatternPage onBack={() => setActiveTab('menu')} memberType={memberType} />;
      case 'smc':
        return <SmcPage onBack={() => setActiveTab('menu')} memberType={memberType} />;
      case 'fajar':
        return <FajarPage onBack={() => setActiveTab('menu')} memberType={memberType} />;
      case 'mrboogang':
        return <MrboobangPage onBack={() => setActiveTab('menu')} memberType={memberType} />;
      case 'money-risk':
        return <MoneyRiskPage onBack={() => setActiveTab('menu')} memberType={memberType} />;
      case 'business':
        return <BusinessPage onBack={() => setActiveTab('menu')} memberType={memberType} />;
      default:
        return (
          <div className="space-y-12 animate-fade-in">
            {/* Enhanced Header */}
            <div className="text-center">
              <div className="inline-flex items-center gap-3 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 backdrop-blur-sm border border-cyan-400/30 rounded-full px-8 py-4 mb-8">
                <Sparkles className="w-6 h-6 text-cyan-400" />
                <span className="text-cyan-400 font-bold text-lg">Premium Resources</span>
                <Sparkles className="w-6 h-6 text-cyan-400" />
              </div>
              
              <h1 className="text-5xl md:text-6xl font-black text-white mb-6">
                Resource <span className="bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 bg-clip-text text-transparent">Menu</span>
              </h1>
              
              <div className="w-48 h-1 bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 mx-auto rounded-full shadow-lg shadow-cyan-400/50 mb-8"></div>
              
              <p className="text-xl text-slate-300 max-w-3xl mx-auto leading-relaxed">
                Akses resource trading eksklusif untuk member Kinetic Family dengan konten premium, analisis mendalam, dan modul pembelajaran dari expert trader
              </p>
            </div>

            {/* Enhanced Resource Menu Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 max-w-8xl mx-auto">
              {resourceMenuItems.map((item, index) => {
                const IconComponent = item.icon;
                
                return (
                  <div
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`group relative ${item.bgColor} backdrop-blur-xl border ${item.borderColor} rounded-3xl p-8 cursor-pointer hover:border-opacity-80 transition-all duration-500 hover:scale-105 hover:shadow-2xl ${item.hoverColor} animate-slide-up overflow-hidden`}
                    style={{ animationDelay: `${index * 0.15}s` }}
                  >
                    {/* Background Glow Effect */}
                    <div className={`absolute inset-0 bg-gradient-to-br ${item.color} opacity-0 group-hover:opacity-10 rounded-3xl transition-opacity duration-500`}></div>
                    
                    {/* Floating Decorative Elements */}
                    <div className="absolute top-4 right-4 w-20 h-20 bg-gradient-to-r from-white/5 to-white/10 rounded-full blur-xl group-hover:scale-150 transition-transform duration-700"></div>
                    <div className="absolute bottom-4 left-4 w-16 h-16 bg-gradient-to-r from-cyan-400/10 to-blue-500/10 rounded-full blur-lg group-hover:scale-125 transition-transform duration-500"></div>
                    
                    <div className="relative z-10">
                      {/* Enhanced Header */}
                      <div className="flex items-center justify-between mb-8">
                        <div className={`w-20 h-20 bg-gradient-to-br ${item.color} rounded-2xl flex items-center justify-center shadow-2xl group-hover:scale-110 group-hover:rotate-6 transition-all duration-500`}>
                          <IconComponent className="w-10 h-10 text-white" />
                        </div>
                        <ChevronRight className="w-8 h-8 text-slate-400 group-hover:text-white group-hover:translate-x-2 transition-all duration-500" />
                      </div>
                      
                      {/* Content */}
                      <div className="space-y-4">
                        <h3 className="text-2xl md:text-3xl font-black text-white group-hover:text-cyan-100 transition-colors duration-300">
                          {item.title}
                        </h3>
                        <p className="text-slate-400 text-lg leading-relaxed group-hover:text-slate-300 transition-colors duration-300">
                          {item.description}
                        </p>
                      </div>

                      {/* Action Indicator */}
                      <div className="flex items-center justify-between mt-8 pt-6 border-t border-slate-600/30">
                        <span className="text-slate-500 text-sm font-medium">Klik untuk akses</span>
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></div>
                          <span className="text-cyan-400 text-sm font-bold">Premium</span>
                        </div>
                      </div>
                    </div>

                    {/* Enhanced Hover Effects */}
                    <div className={`absolute bottom-0 left-0 right-0 h-2 bg-gradient-to-r ${item.color} opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-b-3xl`}></div>
                    
                    {/* Corner Accents */}
                    <div className="absolute top-6 left-6 w-4 h-4 border-t-2 border-l-2 border-cyan-400/30 group-hover:border-cyan-400/70 transition-colors duration-300"></div>
                    <div className="absolute bottom-6 right-6 w-4 h-4 border-b-2 border-r-2 border-blue-400/30 group-hover:border-blue-400/70 transition-colors duration-300"></div>
                  </div>
                );
              })}
            </div>

            {/* Enhanced Info Section */}
            <div className="bg-gradient-to-br from-slate-900/90 via-slate-800/80 to-slate-900/90 backdrop-blur-xl border border-slate-600/40 rounded-3xl p-10 max-w-5xl mx-auto animate-slide-up" style={{ animationDelay: '0.6s' }}>
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-cyan-500/30">
                  <FileText className="w-8 h-8 text-white" />
                </div>
                
                <h3 className="text-3xl md:text-4xl font-black text-white mb-6">
                  Resource Eksklusif <span className="bg-gradient-to-r from-cyan-400 to-purple-600 bg-clip-text text-transparent">Member</span>
                </h3>
                
                <p className="text-xl text-slate-300 leading-relaxed max-w-4xl mx-auto mb-8">
                  Dapatkan akses ke resource trading terlengkap termasuk weekly outlook, daily analysis, 
                  market research mendalam, video tutorial, chart pattern analysis, dan Smart Money Concept 
                  untuk meningkatkan skill trading Anda.
                </p>

                {/* Feature Highlights */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
                  <div className="bg-slate-800/40 rounded-2xl p-6 border border-slate-600/30">
                    <div className="w-12 h-12 bg-gradient-to-r from-green-400 to-green-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                      <FileText className="w-6 h-6 text-white" />
                    </div>
                    <h4 className="text-white font-bold mb-2">PDF Style Viewer</h4>
                    <p className="text-slate-400 text-sm">Tampilan modern seperti PDF dengan navigasi halaman</p>
                  </div>
                  
                  <div className="bg-slate-800/40 rounded-2xl p-6 border border-slate-600/30">
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-400 to-blue-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                      <Play className="w-6 h-6 text-white" />
                    </div>
                    <h4 className="text-white font-bold mb-2">Video Learning</h4>
                    <p className="text-slate-400 text-sm">Tutorial video eksklusif untuk pembelajaran mendalam</p>
                  </div>
                  
                  <div className="bg-slate-800/40 rounded-2xl p-6 border border-slate-600/30">
                    <div className="w-12 h-12 bg-gradient-to-r from-purple-400 to-purple-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                      <BookOpen className="w-6 h-6 text-white" />
                    </div>
                    <h4 className="text-white font-bold mb-2">Real-time Updates</h4>
                    <p className="text-slate-400 text-sm">Konten selalu update sesuai kondisi market terkini</p>
                  </div>
                  
                  <div className="bg-slate-800/40 rounded-2xl p-6 border border-slate-600/30">
                    <div className="w-12 h-12 bg-gradient-to-r from-indigo-400 to-indigo-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                      <Brain className="w-6 h-6 text-white" />
                    </div>
                    <h4 className="text-white font-bold mb-2">Expert Analysis</h4>
                    <p className="text-slate-400 text-sm">Analisis dari trader expert Fajar & Mrboogang</p>
                  </div>
                  
                  <div className="bg-slate-800/40 rounded-2xl p-6 border border-slate-600/30">
                    <div className="w-12 h-12 bg-gradient-to-r from-yellow-400 to-yellow-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                      <DollarSign className="w-6 h-6 text-white" />
                    </div>
                    <h4 className="text-white font-bold mb-2">Risk Management</h4>
                    <p className="text-slate-400 text-sm">Panduan lengkap manajemen modal dan risiko</p>
                  </div>
                  
                  <div className="bg-slate-800/40 rounded-2xl p-6 border border-slate-600/30">
                    <div className="w-12 h-12 bg-gradient-to-r from-slate-400 to-slate-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                      <Briefcase className="w-6 h-6 text-white" />
                    </div>
                    <h4 className="text-white font-bold mb-2">Business Strategy</h4>
                    <p className="text-slate-400 text-sm">Strategi bisnis dan pengembangan karir trader</p>
                  </div>
                  
                  <div className="bg-slate-800/40 rounded-2xl p-6 border border-slate-600/30">
                    <div className="w-12 h-12 bg-gradient-to-r from-orange-400 to-orange-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                      <BarChart3 className="w-6 h-6 text-white" />
                    </div>
                    <h4 className="text-white font-bold mb-2">Chart Pattern</h4>
                    <p className="text-slate-400 text-sm">Analisis pattern teknikal untuk entry yang presisi</p>
                  </div>
                  
                  <div className="bg-slate-800/40 rounded-2xl p-6 border border-slate-600/30">
                    <div className="w-12 h-12 bg-gradient-to-r from-cyan-400 to-cyan-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                      <Brain className="w-6 h-6 text-white" />
                    </div>
                    <h4 className="text-white font-bold mb-2">Smart Money Concept</h4>
                    <p className="text-slate-400 text-sm">Ikuti jejak institutional traders untuk profit konsisten</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4 md:p-6">
      {renderContent()}
    </div>
  );
};

export default ResourceMenu;