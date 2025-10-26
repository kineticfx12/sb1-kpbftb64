import React, { useState, useEffect } from 'react';
import { ArrowLeft, Briefcase, Eye, Clock } from 'lucide-react';
import { resourceService, BusinessModule } from '../../lib/supabase';
import OutlookViewer from './OutlookViewer';

interface BusinessPageProps {
  onBack: () => void;
  memberType?: string;
}

const BusinessPage: React.FC<BusinessPageProps> = ({ onBack, memberType = 'regular' }) => {
  const [modules, setModules] = useState<BusinessModule[]>([]);
  const [selectedModule, setSelectedModule] = useState<BusinessModule | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadModules();
  }, []);

  const loadModules = async () => {
    setIsLoading(true);
    const result = await resourceService.getBusinessModules();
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
          <Briefcase className="w-8 h-8 text-slate-400" />
          <h1 className="text-3xl font-bold text-white">Business Management</h1>
        </div>
        <p className="text-slate-400">Strategi bisnis trading dan pengembangan karir sebagai trader profesional</p>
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
          <Briefcase className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">Belum ada Business Module</h3>
          <p className="text-slate-400">Admin belum menambahkan modul business management</p>
        </div>
      ) : (
        /* Module Cards */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {modules.map((module, index) => (
            <div
              key={module.id}
              onClick={() => setSelectedModule(module)}
              className="group bg-gradient-to-br from-slate-500/10 to-slate-600/5 backdrop-blur-xl border border-slate-500/20 rounded-3xl overflow-hidden cursor-pointer hover:border-slate-400/50 transition-all duration-500 hover:scale-105 hover:shadow-2xl hover:shadow-slate-500/25 animate-slide-up"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* Enhanced Background Effects */}
              <div className="absolute inset-0 bg-gradient-to-br from-slate-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              {/* Cover Image */}
              {module.cover_url ? (
                <div className="relative h-56 bg-gradient-to-r from-slate-500/20 to-slate-600/20 overflow-hidden">
                  <img 
                    src={module.cover_url} 
                    alt={module.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    onError={(e) => {
                      e.currentTarget.parentElement!.innerHTML = `
                        <div class="w-full h-full bg-gradient-to-br from-slate-500/20 to-slate-600/20 flex items-center justify-center">
                          <svg class="w-20 h-20 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m8 0H8m8 0v6a2 2 0 01-2 2H10a2 2 0 01-2-2V6m8 0H8" />
                          </svg>
                        </div>
                      `;
                    }}
                  />
                  {/* Image Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                </div>
              ) : (
                <div className="h-56 bg-gradient-to-br from-slate-500/20 to-slate-600/20 flex items-center justify-center relative overflow-hidden">
                  <Briefcase className="w-20 h-20 text-slate-400 group-hover:scale-110 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-br from-slate-400/10 to-transparent"></div>
                </div>
              )}
              
              {/* Content */}
              <div className="relative p-8">
                <h3 className="text-2xl font-black text-white mb-4 group-hover:text-slate-100 transition-colors duration-300 leading-tight">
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
                  
                  <div className="flex items-center gap-2 bg-gradient-to-r from-slate-500/20 to-slate-600/20 rounded-full px-4 py-2 border border-slate-400/30">
                    <Eye className="w-4 h-4" />
                    <span className="text-slate-400 font-bold text-sm group-hover:text-slate-300 transition-colors duration-300">
                      Baca Module
                    </span>
                  </div>
                </div>
                
                {/* Hover Glow Line */}
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-slate-500 to-slate-600 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-b-3xl"></div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default BusinessPage;