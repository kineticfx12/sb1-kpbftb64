import React from 'react';
import { Crown, Users, TrendingUp, Bell, BookOpen, Gift, MessageCircle, Star, Sparkles, Zap, Brain, Globe } from 'lucide-react';

const VIPMemberSection = () => {
  const benefits = [
    {
      icon: Brain,
      title: "Sinyal Trading Premium",
      description: "Sinyal trading harian dengan win rate 70% untuk Gold, Forex, dan Crypto dari tim analis berpengalaman",
      gradient: "from-cyan-400 to-blue-500"
    },
    {
      icon: Zap,
      title: "Alert Real-time",
      description: "Notifikasi real-time untuk sinyal trading, update pasar, dan peluang trading terbaik",
      gradient: "from-yellow-400 to-orange-500"
    },
    {
      icon: Globe,
      title: "Edukasi Trading Lengkap",
      description: "Akses ke video tutorial, webinar eksklusif, dan materi edukasi trading dari basic hingga advanced",
      gradient: "from-purple-400 to-pink-500"
    },
    {
      icon: Users,
      title: "Komunitas Elite",
      description: "Bergabung dengan grup eksklusif trader sukses dan berbagi strategi serta pengalaman trading",
      gradient: "from-green-400 to-emerald-500"
    },
    {
      icon: Gift,
      title: "Bonus & Rewards",
      description: "Dapatkan bonus trading, cashback, dan reward eksklusif untuk member VIP yang aktif",
      gradient: "from-rose-400 to-red-500"
    },
    {
      icon: MessageCircle,
      title: "Mentoring Personal",
      description: "Bimbingan personal dari trader berpengalaman untuk mengoptimalkan performa trading Anda",
      gradient: "from-indigo-400 to-purple-500"
    }
  ];

  return (
    <section className="py-24 px-4 relative">
      {/* Enhanced floating decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-24 right-12 w-48 h-48 border-2 border-yellow-500/10 rounded-full animate-spin-slow"></div>
        <div className="absolute bottom-24 left-12 w-32 h-32 bg-gradient-to-r from-yellow-500/5 to-orange-500/5 rounded-lg rotate-12 animate-pulse"></div>
        <div className="absolute top-1/3 right-1/4 w-24 h-24 border border-orange-400/20 rotate-45 animate-bounce-slow"></div>
      </div>

      <div className="max-w-7xl mx-auto">
        {/* Enhanced Section Header */}
        <div className="text-center mb-20">
          <div className="inline-flex items-center gap-3 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 backdrop-blur-sm border border-yellow-400/40 rounded-full px-6 py-3 mb-8">
            <Crown className="w-6 h-6 text-yellow-400" />
            <span className="text-yellow-400 font-semibold">Exclusive Membership</span>
          </div>
          
          <div className="flex items-center justify-center gap-4 mb-8">
            <Crown className="w-16 h-16 text-yellow-400 animate-pulse" />
            <h2 className="text-5xl md:text-6xl font-black text-white">
              VIP <span className="bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 bg-clip-text text-transparent">ELITE</span>
            </h2>
            <Crown className="w-16 h-16 text-yellow-400 animate-pulse" />
          </div>
          
          <div className="w-48 h-1 bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 mx-auto rounded-full shadow-lg shadow-yellow-400/50 mb-8"></div>
          
          <p className="text-xl text-slate-300 max-w-4xl mx-auto leading-relaxed">
            Bergabung dengan member VIP Kinetic Family dan dapatkan akses eksklusif ke sinyal premium dan resource terlengkap
          </p>
        </div>

        {/* Enhanced VIP Card */}
        <div className="max-w-5xl mx-auto mb-20">
          <div className="relative bg-gradient-to-br from-slate-900/90 via-slate-800/90 to-slate-900/90 backdrop-blur-sm border-2 border-yellow-400/50 rounded-3xl p-12 md:p-16 overflow-hidden hover:border-yellow-400/70 hover:shadow-2xl hover:shadow-yellow-500/30 transition-all duration-500">
            {/* Enhanced background effects */}
            <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/10 via-orange-500/10 to-red-500/10 rounded-3xl"></div>
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-yellow-400/5 to-transparent animate-pulse"></div>
            
            {/* Floating crown decorations */}
            <div className="absolute top-8 left-8">
              <Crown className="w-20 h-20 text-yellow-400/20 animate-float" />
            </div>
            <div className="absolute bottom-8 right-8">
              <Crown className="w-16 h-16 text-orange-400/20 animate-float" style={{ animationDelay: '1s' }} />
            </div>

            <div className="relative z-10 text-center">
              <div className="flex items-center justify-center gap-4 mb-8">
                <Sparkles className="w-10 h-10 text-yellow-400 animate-pulse" />
                <h3 className="text-4xl md:text-5xl font-black text-white">
                  KINETIC FAMILY <span className="bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">ELITE</span>
                </h3>
                <Sparkles className="w-10 h-10 text-yellow-400 animate-pulse" />
              </div>
              
              <p className="text-2xl text-slate-300 mb-12 leading-relaxed max-w-3xl mx-auto">
                Akses unlimited ke semua fitur Kinetic Family termasuk journal trading, sinyal premium, dan resource eksklusif
              </p>

              {/* Enhanced Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
                {[
                  { value: '3000+', label: 'Active Members', icon: Users, color: 'text-cyan-400' },
                  { value: '70%', label: 'Signal Win Rate', icon: Brain, color: 'text-green-400' },
                  { value: 'Daily', label: 'Trading Signals', icon: Zap, color: 'text-yellow-400' },
                  { value: '24/7', label: 'Community Support', icon: Globe, color: 'text-purple-400' }
                ].map((stat, index) => {
                  const IconComponent = stat.icon;
                  return (
                    <div key={index} className="group/stat bg-slate-800/40 backdrop-blur-sm rounded-2xl p-6 border border-yellow-400/20 hover:border-yellow-400/40 transition-all duration-300 hover:scale-105">
                      <IconComponent className={`w-8 h-8 ${stat.color} mx-auto mb-3 group-hover/stat:scale-110 transition-transform duration-300`} />
                      <div className="text-3xl font-bold text-white mb-2">{stat.value}</div>
                      <div className="text-slate-400 text-sm">{stat.label}</div>
                    </div>
                  );
                })}
              </div>

              {/* Enhanced CTA Button */}
              <a 
                href="https://t.me/kineticfx" 
                target="_blank" 
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-4 bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 hover:from-yellow-300 hover:via-orange-400 hover:to-red-400 text-black font-black px-12 py-6 rounded-2xl text-xl transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-yellow-500/50 relative overflow-hidden"
              >
                {/* Button glow effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-yellow-400/20 to-red-500/20 blur-xl group-hover:blur-2xl transition-all duration-300"></div>
                
                <div className="relative flex items-center gap-4">
                  <MessageCircle className="w-8 h-8 group-hover:rotate-12 transition-transform duration-300" />
                  <span>JOIN KINETIC FAMILY</span>
                  <Crown className="w-8 h-8 group-hover:scale-110 transition-transform duration-300" />
                </div>
              </a>
              
              <p className="text-sm text-slate-500 mt-6">
                Klik untuk akses instant ke Telegram Elite Group
              </p>
            </div>

            {/* Enhanced decorative elements */}
            <div className="absolute top-6 left-6 w-6 h-6 border-t-2 border-l-2 border-yellow-400/40 group-hover:border-yellow-400/70 transition-colors duration-300"></div>
            <div className="absolute bottom-6 right-6 w-6 h-6 border-b-2 border-r-2 border-orange-400/40 group-hover:border-orange-400/70 transition-colors duration-300"></div>
          </div>
        </div>

        {/* Enhanced Benefits Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {benefits.map((benefit, index) => {
            const IconComponent = benefit.icon;
            
            return (
              <div
                key={index}
                className="group relative bg-slate-900/40 backdrop-blur-sm border border-slate-700/30 rounded-3xl p-8 hover:bg-slate-800/50 hover:border-yellow-400/30 transition-all duration-300 hover:scale-103 hover:shadow-2xl hover:shadow-yellow-500/30"
              >
                {/* Enhanced background glow */}
                <div className={`absolute inset-0 bg-gradient-to-br ${benefit.gradient} opacity-0 group-hover:opacity-8 rounded-3xl transition-opacity duration-500`}></div>
                
                <div className="relative z-10">
                  {/* Enhanced Icon */}
                  <div className={`w-20 h-20 bg-gradient-to-br ${benefit.gradient} rounded-2xl flex items-center justify-center shadow-lg shadow-yellow-400/30 group-hover:shadow-xl group-hover:scale-110 transition-all duration-300 mb-8`}>
                    <IconComponent className="w-10 h-10 text-white" />
                  </div>
                  
                  {/* Enhanced Title */}
                  <h3 className="text-2xl font-bold text-white mb-6 group-hover:text-yellow-100 transition-colors duration-300">
                    {benefit.title}
                  </h3>
                  
                  {/* Enhanced Description */}
                  <p className="text-slate-400 text-lg leading-relaxed group-hover:text-slate-300 transition-colors duration-300">
                    {benefit.description}
                  </p>
                </div>

                {/* Enhanced decorative elements */}
                <div className="absolute top-6 right-6 w-4 h-4 border-t-2 border-r-2 border-yellow-400/30 group-hover:border-yellow-400/70 transition-colors duration-300"></div>
                <div className="absolute bottom-6 left-6 w-4 h-4 border-b-2 border-l-2 border-orange-400/30 group-hover:border-orange-400/70 transition-colors duration-300"></div>
                
                {/* Enhanced hover glow line */}
                <div className={`absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r ${benefit.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-b-3xl`}></div>
              </div>
            );
          })}
        </div>

        {/* Enhanced Bottom CTA */}
        <div className="text-center mt-20">
          <div className="bg-gradient-to-r from-slate-900/60 via-slate-800/60 to-slate-900/60 backdrop-blur-sm border border-yellow-400/30 rounded-3xl p-12 max-w-4xl mx-auto hover:border-yellow-400/50 hover:shadow-2xl hover:shadow-yellow-500/30 transition-all duration-500">
            <div className="flex items-center justify-center gap-2 mb-6">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-8 h-8 fill-yellow-400 text-yellow-400 animate-pulse" style={{ animationDelay: `${i * 0.2}s` }} />
              ))}
            </div>
            
            <h3 className="text-3xl md:text-4xl font-bold text-white mb-6">
              Siap Bergabung dengan <span className="bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">Kinetic Family?</span>
            </h3>
            
            <p className="text-xl text-slate-300 mb-10 max-w-2xl mx-auto">
              Dapatkan akses eksklusif ke journal trading, sinyal premium, dan bergabung dengan 3000+ trader sukses
            </p>
            
            <a 
              href="https://t.me/kineticfx" 
              target="_blank" 
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-4 bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 hover:from-yellow-300 hover:via-orange-400 hover:to-red-400 text-black font-black px-12 py-6 rounded-2xl text-xl transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-yellow-500/50 relative overflow-hidden"
            >
              {/* Button glow effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-yellow-400/20 to-red-500/20 blur-xl group-hover:blur-2xl transition-all duration-300"></div>
              
              <div className="relative flex items-center gap-4">
                <MessageCircle className="w-8 h-8 group-hover:rotate-12 transition-transform duration-300" />
                <span>JOIN TELEGRAM ELITE</span>
                <Sparkles className="w-8 h-8 group-hover:scale-110 transition-transform duration-300" />
              </div>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default VIPMemberSection;