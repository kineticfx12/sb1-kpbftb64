import React from 'react';
import { Brain, Shield, Zap, Globe, Cpu, Smartphone } from 'lucide-react';

const ServicesSection = () => {
  const services = [
    {
      icon: Brain,
      title: "Journal Trading Manual",
      description: "Sistem pencatatan trading manual yang mudah digunakan untuk melacak performa dan menganalisis setiap trade Anda",
      gradient: "from-cyan-400 to-blue-500",
      shadowColor: "shadow-cyan-500/30"
    },
    {
      icon: Shield,
      title: "Resource Trading Lengkap",
      description: "Akses ke berbagai materi edukasi, analisis pasar, strategi trading, dan panduan lengkap untuk trader pemula hingga expert",
      gradient: "from-green-400 to-emerald-500", 
      shadowColor: "shadow-green-500/30"
    },
    {
      icon: Zap,
      title: "Sinyal Trading Akurat",
      description: "Sinyal trading harian dengan win rate 70% dari tim analis berpengalaman untuk Gold, Forex, dan Crypto",
      gradient: "from-purple-400 to-pink-500",
      shadowColor: "shadow-purple-500/30"
    },
    {
      icon: Globe,
      title: "Komunitas Global",
      description: "Bergabung dengan 3000+ trader aktif dari seluruh Indonesia dan berbagi pengalaman trading",
      gradient: "from-yellow-400 to-orange-500",
      shadowColor: "shadow-yellow-500/30"
    },
    {
      icon: Cpu,
      title: "Analisis Pasar Harian",
      description: "Dapatkan analisis pasar harian, outlook mingguan, dan update kondisi market terkini",
      gradient: "from-indigo-400 to-purple-500",
      shadowColor: "shadow-indigo-500/30"
    },
    {
      icon: Smartphone,
      title: "Support 24/7",
      description: "Tim support yang siap membantu Anda 24/7 melalui Telegram dan platform komunikasi lainnya",
      gradient: "from-rose-400 to-red-500",
      shadowColor: "shadow-rose-500/30"
    }
  ];

  return (
    <section className="py-32 px-4 relative">
      {/* Enhanced floating decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-16 w-40 h-40 border-2 border-cyan-500/10 rounded-full animate-spin-slow"></div>
        <div className="absolute bottom-20 right-16 w-48 h-48 bg-gradient-to-r from-purple-500/5 to-pink-500/5 rounded-lg rotate-12 animate-pulse"></div>
        <div className="absolute top-1/2 left-1/4 w-24 h-24 border border-blue-400/20 rotate-45 animate-bounce-slow"></div>
        <div className="absolute top-1/3 right-1/3 w-32 h-32 bg-gradient-to-r from-cyan-500/5 to-blue-500/5 rounded-full animate-float"></div>
      </div>

      <div className="max-w-7xl mx-auto">
        {/* Enhanced Section Header */}
        <div className="text-center mb-24">
          <div className="inline-flex items-center gap-3 bg-slate-900/60 backdrop-blur-sm border border-cyan-400/30 rounded-full px-8 py-4 mb-12">
            <div className="w-3 h-3 bg-cyan-400 rounded-full animate-pulse"></div>
            <span className="text-cyan-400 font-semibold text-lg">Kinetic Family Features</span>
            <div className="w-3 h-3 bg-cyan-400 rounded-full animate-pulse"></div>
          </div>
          
          <h2 className="text-6xl md:text-7xl font-black text-white mb-8">
            Fitur <span className="bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 bg-clip-text text-transparent">Unggulan</span>
          </h2>
          
          <div className="w-48 h-1 bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 mx-auto rounded-full shadow-lg shadow-cyan-400/50 mb-12"></div>
          
          <p className="text-2xl text-slate-300 max-w-4xl mx-auto leading-relaxed">
            Komunitas trading terpercaya dengan journal manual, resource lengkap, dan sinyal akurat untuk kesuksesan trading Anda
          </p>
        </div>

        {/* Enhanced Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
          {services.map((service, index) => {
            const IconComponent = service.icon;
            
            return (
              <div
                key={index}
                className={`group relative bg-slate-900/40 backdrop-blur-sm border border-slate-700/30 rounded-3xl p-10 hover:bg-slate-800/50 hover:border-slate-600/40 transition-all duration-300 hover:scale-103 hover:${service.shadowColor} hover:shadow-2xl`}
              >
                {/* Enhanced background glow */}
                <div className={`absolute inset-0 bg-gradient-to-br ${service.gradient} opacity-0 group-hover:opacity-8 rounded-3xl transition-opacity duration-500`}></div>
                
                <div className="relative z-10">
                  {/* Enhanced Icon */}
                  <div className={`w-24 h-24 bg-gradient-to-br ${service.gradient} rounded-2xl flex items-center justify-center mb-8 shadow-lg ${service.shadowColor} group-hover:shadow-xl group-hover:scale-110 transition-all duration-300`}>
                    <IconComponent className="w-12 h-12 text-white" />
                  </div>
                  
                  {/* Title */}
                  <h3 className="text-2xl font-bold text-white mb-6 group-hover:text-cyan-100 transition-colors duration-300">
                    {service.title}
                  </h3>
                  
                  {/* Description */}
                  <p className="text-slate-400 text-lg leading-relaxed group-hover:text-slate-300 transition-colors duration-300">
                    {service.description}
                  </p>
                </div>

                {/* Enhanced decorative elements */}
                <div className="absolute top-6 right-6 w-4 h-4 border-t-2 border-r-2 border-cyan-400/30 group-hover:border-cyan-400/70 transition-colors duration-300"></div>
                <div className="absolute bottom-6 left-6 w-4 h-4 border-b-2 border-l-2 border-blue-400/30 group-hover:border-blue-400/70 transition-colors duration-300"></div>
                
                {/* Enhanced hover glow line */}
                <div className={`absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r ${service.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-b-3xl`}></div>
              </div>
            );
          })}
        </div>

        {/* Enhanced Bottom Section */}
        <div className="text-center mt-24">
          <div className="bg-gradient-to-r from-slate-900/60 via-slate-800/60 to-slate-900/60 backdrop-blur-sm border border-cyan-400/30 rounded-3xl p-12 max-w-4xl mx-auto hover:border-cyan-400/50 hover:shadow-2xl hover:shadow-cyan-500/30 transition-all duration-500">
            <h3 className="text-4xl md:text-5xl font-bold text-white mb-8">
              Siap Bergabung dengan <span className="bg-gradient-to-r from-cyan-400 to-purple-600 bg-clip-text text-transparent">Kinetic Family?</span>
            </h3>
            
            <p className="text-xl text-slate-300 mb-12 max-w-2xl mx-auto leading-relaxed">
              Bergabung dengan 3000+ trader sukses dan mulai journey trading Anda dengan journal manual dan sinyal akurat
            </p>
            
            <a 
              href="https://t.me/KineticFxIndonesia" 
              target="_blank" 
              rel="noopener noreferrer"
              className="group relative inline-block bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 hover:from-cyan-300 hover:via-blue-400 hover:to-purple-500 text-white px-16 py-8 rounded-3xl text-2xl font-black transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-cyan-500/50 overflow-hidden border-2 border-white/20 hover:border-white/40"
            >
              {/* Button glow effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-400/20 to-purple-600/20 blur-xl group-hover:blur-2xl transition-all duration-300"></div>
              
              <div className="relative flex items-center justify-center gap-6">
                <Brain className="w-10 h-10 group-hover:rotate-12 transition-transform duration-300" />
                <span>Bergabung Sekarang</span>
                
                {/* Animated arrow */}
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center group-hover:translate-x-2 transition-transform duration-300">
                  <div className="w-5 h-5 bg-white rounded-full group-hover:scale-110 transition-transform duration-300"></div>
                </div>
              </div>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;