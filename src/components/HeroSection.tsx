import React, { useState, useEffect } from 'react';
import { Users, TrendingUp, Target, Zap, Shield, Rocket } from 'lucide-react';
import TradingChart from './TradingChart';

const HeroSection = () => {
  const [currentTextIndex, setCurrentTextIndex] = useState(0);
  const [currentText, setCurrentText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [charIndex, setCharIndex] = useState(0);

  const texts = [
    "Komunitas Trading KF",
    "Journal Trading Manual", 
    "Resource & Sinyal Trading"
  ];

  useEffect(() => {
    const typeSpeed = 80;
    const deleteSpeed = 40;
    const pauseTime = 2500;

    const timer = setTimeout(() => {
      const fullText = texts[currentTextIndex];

      if (!isDeleting) {
        if (charIndex < fullText.length) {
          setCurrentText(fullText.substring(0, charIndex + 1));
          setCharIndex(charIndex + 1);
        } else {
          setTimeout(() => setIsDeleting(true), pauseTime);
        }
      } else {
        if (charIndex > 0) {
          setCurrentText(fullText.substring(0, charIndex - 1));
          setCharIndex(charIndex - 1);
        } else {
          setIsDeleting(false);
          setCurrentTextIndex((currentTextIndex + 1) % texts.length);
        }
      }
    }, isDeleting ? deleteSpeed : typeSpeed);

    return () => clearTimeout(timer);
  }, [currentTextIndex, charIndex, isDeleting, texts]);

  return (
    <div className="min-h-screen pt-24 pb-20 px-4 relative z-10">
      {/* Floating Geometric Shapes */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-32 h-32 border border-cyan-400/20 rounded-full animate-spin-slow"></div>
        <div className="absolute top-40 right-20 w-24 h-24 border-2 border-blue-500/30 rotate-45 animate-pulse"></div>
        <div className="absolute bottom-40 left-20 w-16 h-16 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-lg animate-bounce-slow"></div>
      </div>

      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center relative z-10">
          {/* Left Content */}
          <div className="space-y-10">
            {/* Main Heading with Typing Effect */}
            <div className="space-y-8">
              <div className="relative">
                <h1 className="text-5xl md:text-6xl lg:text-7xl font-black leading-tight min-h-[240px] flex items-center">
                  <span 
                    className="font-mono bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 bg-clip-text text-transparent relative"
                    style={{
                      filter: 'drop-shadow(0 0 20px #00ffcc) drop-shadow(0 0 40px #0099ff)',
                    }}
                  >
                    {currentText}
                    <span className="animate-pulse ml-2 text-cyan-400">|</span>
                  </span>
                </h1>
                
                {/* Glowing underline */}
                <div className="absolute bottom-8 left-0 w-32 h-1 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full shadow-lg shadow-cyan-400/50"></div>
              </div>
              
              <p className="text-xl md:text-2xl text-slate-300 leading-relaxed max-w-2xl font-light">
                Bergabunglah dengan komunitas trading terpercaya dengan 3000+ member aktif. 
                <span className="text-cyan-400 font-semibold"> Journal trading manual</span> dan resource lengkap untuk trader sukses.
              </p>
            </div>

            {/* Enhanced CTA Button */}
            <div className="flex flex-col sm:flex-row gap-6">
              <a 
                href="/member-area"
                className="group relative bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 hover:from-cyan-300 hover:via-blue-400 hover:to-purple-500 text-white px-10 py-5 rounded-2xl text-lg font-bold transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-cyan-500/50 overflow-hidden inline-flex items-center justify-center"
              >
                {/* Button glow effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-400/20 to-purple-600/20 blur-xl group-hover:blur-2xl transition-all duration-300"></div>
                
                <div className="relative flex items-center gap-3">
                  <Rocket className="w-6 h-6" />
                  <span>Mulai Jurnal Trading</span>
                  
                  {/* Animated arrow */}
                  <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center group-hover:translate-x-1 transition-transform duration-300">
                    <div className="w-3 h-3 bg-white rounded-full"></div>
                  </div>
                </div>
              </a>

              <a 
                href="/member-area"
                className="group border-2 border-cyan-400/50 hover:border-cyan-400 text-cyan-400 hover:text-white px-8 py-5 rounded-2xl text-lg font-semibold transition-all duration-300 hover:bg-cyan-400/10 hover:scale-105 inline-flex items-center justify-center"
              >
                <div className="flex items-center gap-3">
                  <Shield className="w-6 h-6" />
                  <span>Daftar Akun Sekarang</span>
                </div>
              </a>
            </div>

            {/* Enhanced Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 pt-12">
              <div className="group text-center">
                <div className="flex items-center justify-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-xl flex items-center justify-center shadow-lg shadow-cyan-400/30 group-hover:shadow-cyan-400/50 transition-all duration-300">
                    <Users className="text-white" size={24} />
                  </div>
                </div>
                <div className="text-3xl font-bold text-white mb-2 group-hover:text-cyan-400 transition-colors duration-300">120K+</div>
                <div className="text-slate-400 group-hover:text-slate-300 transition-colors duration-300">3000+ Members</div>
              </div>

              <div className="group text-center">
                <div className="flex items-center justify-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-green-400 to-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-green-400/30 group-hover:shadow-green-400/50 transition-all duration-300">
                    <TrendingUp className="text-white" size={24} />
                  </div>
                </div>
                <div className="text-3xl font-bold text-white mb-2 group-hover:text-green-400 transition-colors duration-300">73%</div>
                <div className="text-slate-400 group-hover:text-slate-300 transition-colors duration-300">70% Win Rate</div>
              </div>

              <div className="group text-center">
                <div className="flex items-center justify-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-purple-400 to-pink-500 rounded-xl flex items-center justify-center shadow-lg shadow-purple-400/30 group-hover:shadow-purple-400/50 transition-all duration-300">
                    <Zap className="text-white" size={24} />
                  </div>
                </div>
                <div className="text-3xl font-bold text-white mb-2 group-hover:text-purple-400 transition-colors duration-300">24/7</div>
                <div className="text-slate-400 group-hover:text-slate-300 transition-colors duration-300">Support Aktif</div>
              </div>
            </div>

            <div className="text-xs text-slate-500 pt-6 text-center sm:text-left">
              *Data per Januari 2025 - Komunitas Trading Terpercaya Indonesia
            </div>
          </div>

          {/* Right Content - Enhanced Trading Visual */}
          <div className="relative z-10">
            {/* Main Chart Container */}
            <div className="relative">
              <TradingChart />
              
              {/* Enhanced Floating Elements */}
              <div className="absolute -top-6 -right-6 bg-gradient-to-r from-green-500/90 to-emerald-600/90 backdrop-blur-sm border border-green-400/50 rounded-2xl p-4 animate-float shadow-2xl shadow-green-500/30">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-green-300 rounded-full animate-pulse"></div>
                  <span className="text-green-100 font-bold text-lg">+73.5%</span>
                  <TrendingUp className="w-5 h-5 text-green-200" />
                </div>
                <div className="text-green-200 text-xs mt-1">Monthly Growth</div>
              </div>

              <div className="absolute -bottom-6 -left-6 bg-gradient-to-r from-blue-500/90 to-cyan-600/90 backdrop-blur-sm border border-blue-400/50 rounded-2xl p-4 animate-float shadow-2xl shadow-blue-500/30" style={{ animationDelay: '1.5s' }}>
                <div className="flex items-center gap-3">
                  <Target className="text-blue-200" size={20} />
                  <span className="text-blue-100 font-semibold">AI Trading</span>
                </div>
                <div className="text-blue-200 text-xs mt-1">Real-time Analysis</div>
              </div>

              <div className="absolute top-1/2 -right-8 bg-gradient-to-r from-purple-500/90 to-pink-600/90 backdrop-blur-sm border border-purple-400/50 rounded-2xl p-3 animate-float shadow-2xl shadow-purple-500/30" style={{ animationDelay: '0.8s' }}>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-purple-300 rounded-full animate-ping"></div>
                  <span className="text-purple-100 font-medium text-sm">Live</span>
                </div>
              </div>

              {/* Enhanced Glow Effects */}
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 via-blue-500/10 to-purple-500/10 rounded-3xl blur-2xl -z-10 animate-pulse"></div>
              <div className="absolute inset-0 bg-gradient-to-t from-transparent via-cyan-500/5 to-transparent rounded-3xl blur-xl -z-10"></div>
            </div>
          </div>
        </div>

        {/* Enhanced Features Grid */}
        <div className="mt-32 relative z-10">
          {/* Section Header */}
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Fitur <span className="bg-gradient-to-r from-cyan-400 to-purple-600 bg-clip-text text-transparent">Unggulan</span>
            </h2>
            <div className="w-32 h-1 bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 mx-auto rounded-full shadow-lg shadow-cyan-400/50"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: TrendingUp,
                title: "Journal Trading Manual",
                description: "Catat dan analisis setiap trade Anda dengan sistem journal trading manual yang mudah digunakan dan lengkap.",
                gradient: "from-cyan-400 to-blue-500",
                shadowColor: "shadow-cyan-500/30"
              },
              {
                icon: Shield,
                title: "Resource Trading Lengkap",
                description: "Akses ke berbagai resource trading termasuk analisis pasar, strategi, dan panduan trading terlengkap.",
                gradient: "from-green-400 to-emerald-500",
                shadowColor: "shadow-green-500/30"
              },
              {
                icon: Zap,
                title: "Sinyal Trading Akurat",
                description: "Dapatkan sinyal trading dengan win rate 70% dari tim analis berpengalaman untuk berbagai pair currency.",
                gradient: "from-purple-400 to-pink-500",
                shadowColor: "shadow-purple-500/30"
              }
            ].map((feature, index) => {
              const IconComponent = feature.icon;
              
              return (
                <div
                  key={index}
                  className={`group relative bg-slate-900/40 backdrop-blur-sm border border-slate-700/30 rounded-3xl p-8 hover:bg-slate-800/50 hover:border-slate-600/40 transition-all duration-300 hover:scale-103 hover:${feature.shadowColor} hover:shadow-2xl`}
                >
                  {/* Animated background glow */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-5 rounded-3xl transition-opacity duration-500`}></div>
                  
                  <div className="relative z-10">
                    {/* Enhanced Icon */}
                    <div className={`w-20 h-20 bg-gradient-to-br ${feature.gradient} rounded-2xl flex items-center justify-center mb-6 shadow-lg ${feature.shadowColor} group-hover:shadow-xl group-hover:scale-110 transition-all duration-300`}>
                      <IconComponent className="w-10 h-10 text-white" />
                    </div>
                    
                    {/* Title */}
                    <h3 className="text-2xl font-bold text-white mb-4 group-hover:text-cyan-100 transition-colors duration-300">
                      {feature.title}
                    </h3>
                    
                    {/* Description */}
                    <p className="text-slate-400 leading-relaxed group-hover:text-slate-300 transition-colors duration-300">
                      {feature.description}
                    </p>
                  </div>

                  {/* Decorative corner elements */}
                  <div className="absolute top-4 right-4 w-3 h-3 border-t-2 border-r-2 border-cyan-400/30 group-hover:border-cyan-400/60 transition-colors duration-300"></div>
                  <div className="absolute bottom-4 left-4 w-3 h-3 border-b-2 border-l-2 border-blue-400/30 group-hover:border-blue-400/60 transition-colors duration-300"></div>
                  
                  {/* Hover glow line */}
                  <div className={`absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r ${feature.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-b-3xl`}></div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeroSection;