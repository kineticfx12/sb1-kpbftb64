import React, { useState, useEffect } from 'react';
import { ArrowLeft, Calendar, Eye, Clock } from 'lucide-react';
import { resourceService, WeeklyOutlook } from '../../lib/supabase';
import OutlookViewer from './OutlookViewer';

interface WeeklyOutlookPageProps {
  onBack: () => void;
  memberType?: string;
}

const WeeklyOutlookPage: React.FC<WeeklyOutlookPageProps> = ({ onBack, memberType = 'regular' }) => {
  const [outlooks, setOutlooks] = useState<WeeklyOutlook[]>([]);
  const [selectedOutlook, setSelectedOutlook] = useState<WeeklyOutlook | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadOutlooks();
  }, []);

  const loadOutlooks = async () => {
    setIsLoading(true);
    const result = await resourceService.getWeeklyOutlooks();
    if (result.success) {
      setOutlooks(result.data);
    }
    setIsLoading(false);
  };

  // If viewing specific outlook, show viewer
  if (selectedOutlook) {
    return (
      <OutlookViewer
        outlook={selectedOutlook}
        onBack={() => setSelectedOutlook(null)}
        category="weekly"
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
          <Calendar className="w-8 h-8 text-blue-400" />
          <h1 className="text-3xl font-bold text-white">Weekly Outlook</h1>
        </div>
        <p className="text-slate-400">Analisis dan outlook mingguan untuk trading strategy</p>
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
      ) : outlooks.length === 0 ? (
        <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-12 text-center">
          <Calendar className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">Belum ada Weekly Outlook</h3>
          <p className="text-slate-400">Admin belum menambahkan konten weekly outlook</p>
        </div>
      ) : (
        /* Outlook Cards */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {outlooks.map((outlook, index) => (
            <div
              key={outlook.id}
              onClick={() => setSelectedOutlook(outlook)}
              className="group bg-gradient-to-br from-blue-500/10 to-blue-600/5 backdrop-blur-xl border border-blue-500/20 rounded-3xl overflow-hidden cursor-pointer hover:border-blue-400/50 transition-all duration-500 hover:scale-105 hover:shadow-2xl hover:shadow-blue-500/25 animate-slide-up"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* Enhanced Background Effects */}
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              {/* Cover Image */}
              {outlook.cover_url ? (
                <div className="relative h-56 bg-gradient-to-r from-slate-500/20 to-slate-600/20 overflow-hidden">
                  <img 
                    src={outlook.cover_url} 
                    alt={outlook.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    onError={(e) => {
                      e.currentTarget.parentElement!.innerHTML = `
                        <div class="w-full h-full bg-gradient-to-br from-blue-500/20 to-blue-600/20 flex items-center justify-center">
                          <svg class="w-20 h-20 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                      `;
                    }}
                  />
                  {/* Image Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                </div>
              ) : (
                <div className="h-56 bg-gradient-to-br from-blue-500/20 to-blue-600/20 flex items-center justify-center relative overflow-hidden">
                  <Calendar className="w-20 h-20 text-blue-400 group-hover:scale-110 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-400/10 to-transparent"></div>
                </div>
              )}
              
              {/* Content */}
              <div className="relative p-8">
                <h3 className="text-2xl font-black text-white mb-4 group-hover:text-blue-100 transition-colors duration-300 leading-tight">
                  {outlook.title}
                </h3>
                
                <div className="flex items-center justify-between mt-6">
                  <div className="flex items-center gap-2 bg-slate-800/50 rounded-full px-3 py-1">
                    <Clock className="w-4 h-4" />
                    <span className="text-slate-400 text-xs font-medium">
                      {new Date(outlook.created_at).toLocaleDateString('id-ID')}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2 bg-gradient-to-r from-blue-500/20 to-blue-600/20 rounded-full px-4 py-2 border border-blue-400/30">
                    <Eye className="w-4 h-4" />
                    <span className="text-blue-400 font-bold text-sm group-hover:text-blue-300 transition-colors duration-300">
                      Baca Outlook
                    </span>
                  </div>
                </div>
                
                {/* Hover Glow Line */}
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-blue-600 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-b-3xl"></div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default WeeklyOutlookPage;