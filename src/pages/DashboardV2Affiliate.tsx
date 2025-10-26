import React from 'react';
import { Rocket, Star, Sparkles } from 'lucide-react';
import '../styles/dashboardv2.css';

const DashboardV2Affiliate: React.FC = () => {
  return (
    <div className="min-h-[70vh] flex items-center justify-center v2-animate-fade">
      <div className="v2-glass-card max-w-2xl w-full text-center p-8 sm:p-12">
        <div className="relative mb-8">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-32 h-32 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full opacity-20 blur-3xl animate-pulse"></div>
          </div>
          <div className="relative w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-2xl animate-bounce-slow">
            <Rocket className="w-12 h-12 text-white" />
          </div>
          <div className="absolute -top-2 left-1/2 -translate-x-1/2 -translate-y-full">
            <Star className="w-6 h-6 text-yellow-400 animate-spin-slow" />
          </div>
          <div className="absolute top-8 right-1/4">
            <Sparkles className="w-5 h-5 text-blue-400 animate-pulse" />
          </div>
          <div className="absolute top-8 left-1/4">
            <Sparkles className="w-4 h-4 text-purple-400 animate-pulse" style={{ animationDelay: '0.5s' }} />
          </div>
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-slate-800 mb-4">
          Coming Soon
        </h1>
        <div className="inline-block px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full mb-6">
          <p className="text-white font-semibold text-sm">Affiliate Program</p>
        </div>
        <p className="text-base sm:text-lg text-slate-600 mb-8 max-w-md mx-auto">
          Kami sedang mempersiapkan program affiliate yang luar biasa untuk Anda. Nantikan peluncuran fitur ini segera!
        </p>

        <div className="flex flex-col sm:flex-row gap-3 items-center justify-center text-sm text-slate-500">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span>In Development</span>
          </div>
          <span className="hidden sm:inline">•</span>
          <span>Stay Tuned for Updates</span>
        </div>

        <div className="mt-8 pt-8 border-t border-slate-200">
          <p className="text-xs text-slate-500">
            Fitur ini akan segera tersedia. Terima kasih atas kesabaran Anda!
          </p>
        </div>
      </div>
    </div>
  );
};

export default DashboardV2Affiliate;
