import React, { useState, useEffect } from 'react';
import { ArrowLeft, Brain, Eye, Clock } from 'lucide-react';
import { resourceService, FajarModule } from '../../lib/supabase';
import OutlookViewer from './OutlookViewer';

interface FajarPageProps {
  onBack: () => void;
  memberType?: string;
}

const FajarPage: React.FC<FajarPageProps> = ({ onBack, memberType = 'regular' }) => {
  const [modules, setModules] = useState<FajarModule[]>([]);
  const [selectedModule, setSelectedModule] = useState<FajarModule | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadModules();
  }, []);

  const loadModules = async () => {
    setIsLoading(true);
    const result = await resourceService.getFajarModules();
    if (result.success) {
      setModules(result.data);
    }
    setIsLoading(false);
  };

  // If viewing specific module, show viewer
  if (selectedModule) {
    return (
      <OutlookViewer
        outlook={selectedModule}
        onBack={() => setSelectedModule(null)}
        category="modules"
        memberType={memberType}
      />
    );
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
          Kembali ke Resource Menu
        </button>
      </div>

      <div className="text-center">
        <div className="flex items-center justify-center gap-3 mb-4">
          <Brain className="w-8 h-8 text-indigo-400" />
          <h1 className="text-3xl font-bold text-white">Fajar Modul & Analyst</h1>
        </div>
        <p className="text-slate-400">Modul pembelajaran dan analisis trading dari Fajar dengan strategi teruji</p>
      </div>

      {/* Loading State */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, index) => (
            <div key={index} className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6 animate-pulse">
              <div className="h-4 bg-slate-700 rounded mb-4"></div>
              <div className="h-20 bg-slate-700 rounded mb-4"></div>
              <div className="h-3 bg-slate-700 rounded"></div>
            </div>
          ))}
        </div>
      ) : modules.length === 0 ? (
        <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-12 text-center">
          <Brain className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">Belum ada Fajar Module</h3>
          <p className="text-slate-400">Admin belum menambahkan modul dari Fajar</p>
        </div>
      ) : (
        /* Module Cards */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {modules.map((module, index) => (
            <div
              key={module.id}
              onClick={() => setSelectedModule(module)}
              className="group bg-gradient-to-br from-indigo-500/10 to-indigo-600/5 backdrop-blur-xl border border-indigo-500/20 rounded-3xl overflow-hidden cursor-pointer hover:border-indigo-400/50 transition-all duration-500 hover:scale-105 hover:shadow-2xl hover:shadow-indigo-500/25 animate-slide-up"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* Enhanced Background Effects */}
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              {/* Cover Image */}
              {module.cover_url ? (
                <div className="relative h-56 bg-gradient-to-r from-slate-500/20 to-slate-600/20 overflow-hidden">
                  <img 
                    src={module.cover_url} 
                    alt={module.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    onError={(e) => {
                      e.currentTarget.parentElement!.innerHTML = `
                        <div class="w-full h-full bg-gradient-to-br from-indigo-500/20 to-indigo-600/20 flex items-center justify-center">
                          <svg class="w-20 h-20 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                          </svg>
                        </div>
                      `;
                    }}
                  />
                  {/* Image Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                </div>
              ) : (
                <div className="h-56 bg-gradient-to-br from-indigo-500/20 to-indigo-600/20 flex items-center justify-center relative overflow-hidden">
                  <Brain className="w-20 h-20 text-indigo-400 group-hover:scale-110 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-br from-indigo-400/10 to-transparent"></div>
                </div>
              )}
              
              {/* Content */}
              <div className="relative p-8">
                <h3 className="text-2xl font-black text-white mb-4 group-hover:text-indigo-100 transition-colors duration-300 leading-tight">
                  {module.title}
                </h3>
                
                <p className="text-slate-400 text-base mb-6 line-clamp-2 group-hover:text-slate-300 transition-colors duration-300 leading-relaxed">
                  {module.description}
                </p>
                
                <div className="flex items-center justify-between mt-6">
                  <div className="flex items-center gap-2 bg-slate-800/50 rounded-full px-3 py-1">
                    <Clock className="w-4 h-4" />
                    <span className="text-slate-400 text-xs font-medium">
                      {new Date(module.created_at).toLocaleDateString('id-ID')}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2 bg-gradient-to-r from-indigo-500/20 to-indigo-600/20 rounded-full px-4 py-2 border border-indigo-400/30">
                    <Eye className="w-4 h-4" />
                    <span className="text-indigo-400 font-bold text-sm group-hover:text-indigo-300 transition-colors duration-300">
                      Baca Module
                    </span>
                  </div>
                </div>
                
                {/* Hover Glow Line */}
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 to-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-b-3xl"></div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FajarPage;