import React from 'react';
import { Lock, Crown, Zap, MessageCircle, Shield } from 'lucide-react';

interface LockOverlayProps {
  isVisible: boolean;
  pageNumber: number;
  totalPages: number;
}

const LockOverlay: React.FC<LockOverlayProps> = ({ 
  isVisible, 
  pageNumber, 
  totalPages 
}) => {
  if (!isVisible) return null;

  const handleUpgradeClick = () => {
    // Redirect to Telegram for upgrade
    window.open('https://t.me/kineticfx', '_blank');
  };

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center animate-fade-in">
      {/* Enhanced Blur Background */}
      <div 
        className="absolute inset-0 rounded-3xl transition-all duration-500"
        style={{
          backgroundColor: 'rgba(15, 23, 42, 0.85)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)'
        }}
      ></div>
      
      {/* Lock Content Card */}
      <div className="relative z-10 text-center max-w-lg mx-auto p-6">
        {/* Enhanced Lock Card */}
        <div className="bg-gradient-to-br from-slate-900/95 via-slate-800/90 to-slate-900/95 backdrop-blur-xl border border-slate-600/50 rounded-3xl p-8 shadow-2xl">
          {/* Floating Elements */}
          <div className="absolute -top-4 -left-4 w-8 h-8 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full animate-bounce opacity-80"></div>
          <div className="absolute -top-2 -right-6 w-6 h-6 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full animate-pulse opacity-60"></div>
          
          {/* Lock Icon with Enhanced Glow */}
          <div className="relative mb-8">
            <div className="w-24 h-24 bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 rounded-full flex items-center justify-center mx-auto shadow-2xl shadow-yellow-500/50 animate-pulse">
              <Lock className="w-12 h-12 text-black" />
            </div>
            
            {/* Floating Crown */}
            <div className="absolute -top-3 -right-3 w-10 h-10 bg-gradient-to-r from-yellow-300 to-yellow-400 rounded-full flex items-center justify-center animate-bounce shadow-lg">
              <Crown className="w-6 h-6 text-black" />
            </div>
          </div>

          {/* Enhanced Lock Messages */}
          <div className="space-y-6 mb-8">
            <h3 className="text-3xl font-black text-white mb-4 animate-pulse">
              🔥 Premium Content Locked
            </h3>
            
            <div className="bg-gradient-to-r from-yellow-400/20 via-orange-500/20 to-red-500/20 border border-yellow-400/50 rounded-2xl p-6 backdrop-blur-sm">
              <p className="text-2xl font-bold text-yellow-400 mb-4">
                💎 Upgrade Required
              </p>
              <p className="text-lg text-white font-semibold mb-4">
                Akses Premium Member Area
              </p>
              <div className="bg-black/40 rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-cyan-400 font-bold">🎯 KF Circle:</span>
                  <span className="text-green-400 font-black">GRATIS</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-yellow-400 font-bold">💎 Pro Member:</span>
                  <span className="text-green-400 font-black">Rp 25,000</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-purple-400 font-bold">🚀 Advance:</span>
                  <span className="text-green-400 font-black">Rp 50,000</span>
                </div>
              </div>
            </div>
          </div>

          {/* Page Progress Info */}
          <div className="bg-slate-800/60 rounded-2xl p-4 mb-6 border border-slate-600/30">
            <div className="flex items-center justify-between mb-3">
              <span className="text-slate-300 text-sm">Progress</span>
              <span className="text-cyan-400 font-bold">Halaman {pageNumber} dari {totalPages}</span>
            </div>
            <div className="w-full bg-slate-700/50 rounded-full h-3">
              <div 
                className="h-3 bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 rounded-full transition-all duration-500"
                style={{ width: `${(pageNumber / totalPages) * 100}%` }}
              ></div>
            </div>
            <p className="text-slate-400 text-xs mt-2">Konten Premium • Butuh Upgrade</p>
          </div>

          {/* Enhanced Upgrade Button */}
          <button
            onClick={handleUpgradeClick}
            className="group relative w-full bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 hover:from-yellow-300 hover:via-orange-400 hover:to-red-400 text-black font-black py-4 px-8 rounded-2xl text-lg transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-yellow-500/50 overflow-hidden border-2 border-white/20 hover:border-white/40"
          >
            {/* Button glow effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-yellow-400/30 to-red-500/30 blur-xl group-hover:blur-2xl transition-all duration-300"></div>
            
            <div className="relative flex items-center justify-center gap-3">
              <Zap className="w-6 h-6 group-hover:rotate-12 transition-transform duration-300" />
              <span>UPGRADE SEKARANG</span>
              <MessageCircle className="w-6 h-6 group-hover:scale-110 transition-transform duration-300" />
            </div>
          </button>

          {/* Additional Benefits */}
          <div className="mt-6 space-y-3">
            <div className="flex items-center justify-center gap-2 text-green-400 text-sm">
              <Shield className="w-4 h-4" />
              <span className="font-medium">Akses Unlimited Semua Resource</span>
            </div>
            <div className="flex items-center justify-center gap-2 text-blue-400 text-sm">
              <Zap className="w-4 h-4" />
              <span className="font-medium">Instant Access • No Waiting</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LockOverlay;