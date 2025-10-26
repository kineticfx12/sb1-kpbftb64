import React from 'react';
import { TrendingUp, Zap, Target } from 'lucide-react';

const TradingChart = () => {
  return (
    <div className="relative w-full h-[450px] bg-gradient-to-br from-slate-900/90 via-slate-800/90 to-slate-900/90 backdrop-blur-sm rounded-3xl border-2 border-slate-700/50 p-8 overflow-hidden group hover:border-cyan-400/50 transition-all duration-500">
      {/* Enhanced background effects */}
      <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 via-blue-500/5 to-purple-500/5 rounded-3xl group-hover:from-cyan-500/10 group-hover:via-blue-500/10 group-hover:to-purple-500/10 transition-all duration-500"></div>
      
      {/* Main Chart Area */}
      <div className="relative h-full">
        {/* Enhanced Chart SVG */}
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 350">
          <defs>
            {/* Enhanced gradients */}
            <linearGradient id="chartLineGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.9"/>
              <stop offset="50%" stopColor="#3b82f6" stopOpacity="0.6"/>
              <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.3"/>
            </linearGradient>
            
            <linearGradient id="chartAreaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.4"/>
              <stop offset="50%" stopColor="#3b82f6" stopOpacity="0.2"/>
              <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.1"/>
            </linearGradient>
            
            {/* Enhanced glow filters */}
            <filter id="ultraGlow" x="-200%" y="-200%" width="500%" height="500%">
              <feGaussianBlur stdDeviation="8" result="coloredBlur"/>
              <feMerge> 
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>

            <filter id="neonGlow" x="-300%" y="-300%" width="600%" height="600%">
              <feGaussianBlur stdDeviation="12" result="coloredBlur"/>
              <feMerge> 
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>
          
          {/* Grid pattern */}
          <defs>
            <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(6, 182, 212, 0.1)" strokeWidth="0.5"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
          
          {/* Enhanced chart area fill */}
          <path
            d="M 30 320 L 60 280 L 90 240 L 120 200 L 150 160 L 180 120 L 210 100 L 240 80 L 270 60 L 300 40 L 330 30 L 360 20 L 370 15 L 370 320 L 30 320 Z"
            fill="url(#chartAreaGradient)"
            filter="url(#ultraGlow)"
          />
          
          {/* Multiple glow layers for enhanced effect */}
          <path
            d="M 30 320 L 60 280 L 90 240 L 120 200 L 150 160 L 180 120 L 210 100 L 240 80 L 270 60 L 300 40 L 330 30 L 360 20 L 370 15"
            fill="none"
            stroke="#06b6d4"
            strokeWidth="6"
            strokeOpacity="0.3"
            filter="url(#neonGlow)"
          />

          <path
            d="M 30 320 L 60 280 L 90 240 L 120 200 L 150 160 L 180 120 L 210 100 L 240 80 L 270 60 L 300 40 L 330 30 L 360 20 L 370 15"
            fill="none"
            stroke="#3b82f6"
            strokeWidth="4"
            strokeOpacity="0.6"
            filter="url(#ultraGlow)"
          />

          <path
            d="M 30 320 L 60 280 L 90 240 L 120 200 L 150 160 L 180 120 L 210 100 L 240 80 L 270 60 L 300 40 L 330 30 L 360 20 L 370 15"
            fill="none"
            stroke="#ffffff"
            strokeWidth="2"
            strokeOpacity="0.9"
          />

          {/* Enhanced endpoint with pulsing effect */}
          <circle cx="370" cy="15" r="8" fill="#06b6d4" filter="url(#neonGlow)">
            <animate attributeName="r" values="8;12;8" dur="2s" repeatCount="indefinite"/>
          </circle>
          
          <circle cx="370" cy="15" r="4" fill="#ffffff" opacity="1">
            <animate attributeName="opacity" values="1;0.5;1" dur="1.5s" repeatCount="indefinite"/>
          </circle>

          {/* Data points along the line */}
          {[
            {x: 60, y: 280}, {x: 120, y: 200}, {x: 180, y: 120}, 
            {x: 240, y: 80}, {x: 300, y: 40}, {x: 360, y: 20}
          ].map((point, index) => (
            <circle 
              key={index}
              cx={point.x} 
              cy={point.y} 
              r="3" 
              fill="#06b6d4" 
              className="animate-pulse"
              style={{ animationDelay: `${index * 0.3}s` }}
            />
          ))}
        </svg>

        {/* Enhanced Crypto Coins */}
        <div className="absolute top-8 left-8">
          <div className="relative w-20 h-20 transform hover:scale-110 transition-transform duration-300 group">
            <div className="absolute inset-0 bg-green-600/30 rounded-full blur-lg transform translate-y-2 group-hover:blur-xl transition-all duration-300"></div>
            
            <div className="relative w-20 h-20 bg-gradient-to-br from-green-300 via-green-500 to-green-700 rounded-full shadow-2xl border-4 border-green-200/30 group-hover:border-green-200/50 transition-all duration-300">
              <div className="absolute inset-3 bg-gradient-to-br from-green-200/40 to-transparent rounded-full"></div>
              
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-white font-black text-2xl drop-shadow-lg">$</div>
              </div>
              
              <div className="absolute top-3 left-4 w-4 h-4 bg-white/40 rounded-full blur-sm"></div>
            </div>
            
            <div className="absolute -bottom-2 -right-2 bg-slate-800/90 backdrop-blur-sm rounded-full px-3 py-2 text-xs text-green-400 font-bold border border-green-400/30 shadow-lg">
              USD
            </div>
          </div>
        </div>

        <div className="absolute top-24 right-20">
          <div className="relative w-20 h-20 transform hover:scale-110 transition-transform duration-300 group">
            <div className="absolute inset-0 bg-yellow-600/30 rounded-full blur-lg transform translate-y-2 group-hover:blur-xl transition-all duration-300"></div>
            
            <div className="relative w-20 h-20 bg-gradient-to-br from-yellow-300 via-yellow-500 to-yellow-700 rounded-full shadow-2xl border-4 border-yellow-200/30 group-hover:border-yellow-200/50 transition-all duration-300">
              <div className="absolute inset-3 bg-gradient-to-br from-yellow-200/40 to-transparent rounded-full"></div>
              
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-white font-black text-xl drop-shadow-lg">AU</div>
              </div>
              
              <div className="absolute top-3 left-4 w-4 h-4 bg-white/40 rounded-full blur-sm"></div>
            </div>
            
            <div className="absolute -bottom-2 -right-2 bg-slate-800/90 backdrop-blur-sm rounded-full px-3 py-2 text-xs text-yellow-400 font-bold border border-yellow-400/30 shadow-lg">
              GOLD
            </div>
          </div>
        </div>

        {/* Enhanced Performance Badges */}
        <div className="absolute top-8 right-8">
          <div className="bg-gradient-to-r from-green-500/90 to-emerald-600/90 backdrop-blur-sm rounded-2xl px-6 py-3 flex items-center gap-3 border border-green-400/40 shadow-2xl shadow-green-500/30 hover:scale-105 transition-all duration-300">
            <div className="w-3 h-3 bg-green-300 rounded-full animate-pulse"></div>
            <span className="text-green-100 font-bold text-lg drop-shadow-lg">+85.3%</span>
            <TrendingUp className="w-5 h-5 text-green-200" />
          </div>
        </div>

        <div className="absolute bottom-20 right-8">
          <div className="bg-gradient-to-r from-blue-500/90 to-cyan-600/90 backdrop-blur-sm rounded-2xl px-6 py-3 flex items-center gap-3 border border-blue-400/40 shadow-2xl shadow-blue-500/30 hover:scale-105 transition-all duration-300">
            <Target className="w-6 h-6 text-blue-200" />
            <span className="text-blue-100 font-bold text-lg drop-shadow-lg">AI Active</span>
          </div>
        </div>

        <div className="absolute bottom-8 left-8">
          <div className="bg-gradient-to-r from-purple-500/90 to-pink-600/90 backdrop-blur-sm rounded-2xl px-6 py-3 flex items-center gap-3 border border-purple-400/40 shadow-2xl shadow-purple-500/30 hover:scale-105 transition-all duration-300">
            <Zap className="w-5 h-5 text-purple-200" />
            <span className="text-purple-100 font-bold text-lg drop-shadow-lg">Live</span>
          </div>
        </div>

        {/* Enhanced glow effects */}
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 via-blue-500/10 to-purple-500/10 rounded-3xl blur-2xl -z-10 group-hover:from-cyan-500/20 group-hover:via-blue-500/20 group-hover:to-purple-500/20 transition-all duration-500"></div>
      </div>
    </div>
  );
};

export default TradingChart;