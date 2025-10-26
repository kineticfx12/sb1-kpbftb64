import React, { useState, useEffect } from 'react';
import { ArrowLeft, Play, Eye, Clock, ExternalLink } from 'lucide-react';
import { resourceService, Module } from '../../lib/supabase';
import OutlookViewer from './OutlookViewer';

interface ModulesPageProps {
  onBack: () => void;
  memberType?: string;
}

const ModulesPage: React.FC<ModulesPageProps> = ({ onBack, memberType = 'regular' }) => {
  const [modules, setModules] = useState<Module[]>([]);
  const [selectedModule, setSelectedModule] = useState<Module | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadModules();
  }, []);

  const loadModules = async () => {
    setIsLoading(true);
    const result = await resourceService.getModules();
    if (result.success) {
      setModules(result.data);
    }
    setIsLoading(false);
  };

  // Convert YouTube URL to embed format
  const getEmbedUrl = (url: string) => {
    if (url.includes('youtube.com/watch?v=')) {
      const videoId = url.split('v=')[1]?.split('&')[0];
      return `https://www.youtube.com/embed/${videoId}`;
    } else if (url.includes('youtu.be/')) {
      const videoId = url.split('youtu.be/')[1]?.split('?')[0];
      return `https://www.youtube.com/embed/${videoId}`;
    } else if (url.includes('youtube.com/embed/')) {
      return url;
    }
    return url;
  };

  // If viewing specific module, show video player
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
          <Play className="w-8 h-8 text-red-400" />
          <h1 className="text-3xl font-bold text-white">Video Modules</h1>
        </div>
        <p className="text-slate-400">Modul pembelajaran trading dalam bentuk video tutorial</p>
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
          <Play className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">Belum ada Video Module</h3>
          <p className="text-slate-400">Admin belum menambahkan modul pembelajaran video</p>
        </div>
      ) : (
        /* Module Cards */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {modules.map((module, index) => (
            <div
              key={module.id}
              onClick={() => setSelectedModule(module)}
              className="group bg-gradient-to-br from-red-500/10 to-red-600/5 backdrop-blur-xl border border-red-500/20 rounded-3xl overflow-hidden cursor-pointer hover:border-red-400/50 transition-all duration-500 hover:scale-105 hover:shadow-2xl hover:shadow-red-500/25 animate-slide-up"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* Enhanced Background Effects */}
              <div className="absolute inset-0 bg-gradient-to-br from-red-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              {/* Video Thumbnail */}
              <div className="relative h-56 bg-gradient-to-br from-red-500/20 to-red-600/20 flex items-center justify-center overflow-hidden">
                <Play className="w-20 h-20 text-red-400 group-hover:scale-110 transition-transform duration-500" />
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors duration-500"></div>
                {/* Play Button Overlay */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm group-hover:scale-125 transition-transform duration-500">
                    <Play className="w-8 h-8 text-white ml-1" />
                  </div>
                </div>
              </div>
              
              {/* Content */}
              <div className="relative p-8">
                <h3 className="text-2xl font-black text-white mb-4 group-hover:text-red-100 transition-colors duration-300 leading-tight">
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
                  
                  <div className="flex items-center gap-2 bg-gradient-to-r from-red-500/20 to-red-600/20 rounded-full px-4 py-2 border border-red-400/30">
                    <Play className="w-4 h-4" />
                    <span className="text-red-400 font-bold text-sm group-hover:text-red-300 transition-colors duration-300">
                      Tonton Video
                    </span>
                  </div>
                </div>
                
                {/* Hover Glow Line */}
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-red-500 to-red-600 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-b-3xl"></div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ModulesPage;