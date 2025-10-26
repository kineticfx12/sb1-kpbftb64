import React, { useState, useEffect } from 'react';
import { ArrowLeft, BookOpen, Eye, Clock } from 'lucide-react';
import { resourceService, MarketResearch } from '../../lib/supabase';
import OutlookViewer from './OutlookViewer';

interface MarketResearchPageProps {
  onBack: () => void;
  memberType?: string;
}

const MarketResearchPage: React.FC<MarketResearchPageProps> = ({ onBack, memberType = 'regular' }) => {
  const [researches, setResearches] = useState<MarketResearch[]>([]);
  const [selectedResearch, setSelectedResearch] = useState<MarketResearch | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadResearches();
  }, []);

  const loadResearches = async () => {
    setIsLoading(true);
    const result = await resourceService.getMarketResearch();
    if (result.success) {
      setResearches(result.data);
    }
    setIsLoading(false);
  };

  // If viewing specific research, show viewer
  if (selectedResearch) {
    return (
      <OutlookViewer
        outlook={selectedResearch}
        onBack={() => setSelectedResearch(null)}
        category="research"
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
          <BookOpen className="w-8 h-8 text-purple-400" />
          <h1 className="text-3xl font-bold text-white">Market Research</h1>
        </div>
        <p className="text-slate-400">Riset mendalam tentang kondisi pasar dan analisis fundamental</p>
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
      ) : researches.length === 0 ? (
        <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-12 text-center">
          <BookOpen className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">Belum ada Market Research</h3>
          <p className="text-slate-400">Admin belum menambahkan konten market research</p>
        </div>
      ) : (
        /* Research Cards */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {researches.map((research, index) => (
            <div
              key={research.id}
              onClick={() => setSelectedResearch(research)}
              className="group bg-gradient-to-br from-purple-500/10 to-purple-600/5 backdrop-blur-xl border border-purple-500/20 rounded-3xl overflow-hidden cursor-pointer hover:border-purple-400/50 transition-all duration-500 hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/25 animate-slide-up"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* Enhanced Background Effects */}
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              {/* Cover Image */}
              {research.cover_url ? (
                <div className="relative h-56 bg-gradient-to-r from-slate-500/20 to-slate-600/20 overflow-hidden">
                  <img 
                    src={research.cover_url} 
                    alt={research.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    onError={(e) => {
                      e.currentTarget.parentElement!.innerHTML = `
                        <div class="w-full h-full bg-gradient-to-br from-purple-500/20 to-purple-600/20 flex items-center justify-center">
                          <svg class="w-20 h-20 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                          </svg>
                        </div>
                      `;
                    }}
                  />
                  {/* Image Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                </div>
              ) : (
                <div className="h-56 bg-gradient-to-br from-purple-500/20 to-purple-600/20 flex items-center justify-center relative overflow-hidden">
                  <BookOpen className="w-20 h-20 text-purple-400 group-hover:scale-110 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-br from-purple-400/10 to-transparent"></div>
                </div>
              )}
              
              {/* Content */}
              <div className="relative p-8">
                <h3 className="text-2xl font-black text-white mb-4 group-hover:text-purple-100 transition-colors duration-300 leading-tight">
                  {research.title}
                </h3>
                
                <div className="flex items-center justify-between mt-6">
                  <div className="flex items-center gap-2 bg-slate-800/50 rounded-full px-3 py-1">
                    <Clock className="w-4 h-4" />
                    <span className="text-slate-400 text-xs font-medium">
                      {new Date(research.created_at).toLocaleDateString('id-ID')}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2 bg-gradient-to-r from-purple-500/20 to-purple-600/20 rounded-full px-4 py-2 border border-purple-400/30">
                    <Eye className="w-4 h-4" />
                    <span className="text-purple-400 font-bold text-sm group-hover:text-purple-300 transition-colors duration-300">
                      Baca Research
                    </span>
                  </div>
                </div>
                
                {/* Hover Glow Line */}
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-500 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-b-3xl"></div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MarketResearchPage;