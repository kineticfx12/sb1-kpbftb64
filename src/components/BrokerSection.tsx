import React from 'react';
import { Star, CheckCircle, Shield, Zap, Globe, Award } from 'lucide-react';

const BrokerSection = () => {
  const brokers = [
    {
      name: "Exness",
      rating: 4.9,
      description: "Broker terpercaya dengan spread rendah dan eksekusi cepat untuk trading optimal",
      features: [
        "Instant Withdrawal",
        "Copy Trading Available",
        "Spread mulai 0.0 pip"
      ],
      gradient: "from-cyan-400 to-blue-500",
      shadowColor: "shadow-cyan-500/40",
      badge: "Most Popular"
    },
    {
      name: "Vantage",
      rating: 4.8,
      description: "Broker global dengan sistem manajemen risiko terbaik dan platform trading canggih",
      features: [
        "Bonus deposit 100%",
        "Leverage hingga 1:1000",
        "24/7 Customer Support"
      ],
      gradient: "from-blue-500 to-indigo-600",
      shadowColor: "shadow-blue-500/40",
      badge: "Best Technology"
    },
    {
      name: "Finex",
      rating: 4.7,
      description: "Broker terdepan dengan transparansi tinggi dan keamanan dana yang terjamin",
      features: [
        "Spread rendah terjamin",
        "Proteksi dana nasabah",
        "Regulasi internasional"
      ],
      gradient: "from-purple-500 to-pink-600",
      shadowColor: "shadow-purple-500/40",
      badge: "Most Secure"
    }
  ];

  const renderStars = (rating: number) => {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    const stars = [];

    for (let i = 0; i < fullStars; i++) {
      stars.push(
        <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400 drop-shadow-lg" />
      );
    }

    if (hasHalfStar) {
      stars.push(
        <div key="half" className="relative w-5 h-5">
          <Star className="w-5 h-5 text-gray-400 absolute" />
          <div className="overflow-hidden w-1/2">
            <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
          </div>
        </div>
      );
    }

    return stars;
  };

  return (
    <section className="py-24 px-4 relative">
      {/* Enhanced floating decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-16 w-36 h-36 border-2 border-blue-500/10 rounded-full animate-spin-slow"></div>
        <div className="absolute bottom-20 right-16 w-44 h-44 bg-gradient-to-r from-purple-500/5 to-pink-500/5 rounded-lg rotate-12 animate-pulse"></div>
        <div className="absolute top-1/2 left-1/4 w-20 h-20 border border-cyan-400/20 rotate-45 animate-bounce-slow"></div>
      </div>

      <div className="max-w-7xl mx-auto">
        {/* Enhanced Section Header */}
        <div className="text-center mb-20">
          <div className="inline-flex items-center gap-3 bg-slate-900/60 backdrop-blur-sm border border-blue-400/30 rounded-full px-6 py-3 mb-8">
            <Shield className="w-5 h-5 text-blue-400" />
            <span className="text-blue-400 font-semibold">Trusted Partners</span>
          </div>
          
          <h2 className="text-5xl md:text-6xl font-black text-white mb-6">
            Broker <span className="bg-gradient-to-r from-blue-400 via-cyan-500 to-teal-400 bg-clip-text text-transparent">Terpercaya</span>
          </h2>
          
          <div className="w-40 h-1 bg-gradient-to-r from-blue-400 via-cyan-500 to-teal-400 mx-auto rounded-full shadow-lg shadow-blue-400/50 mb-8"></div>
          
          <p className="text-xl text-slate-300 max-w-3xl mx-auto leading-relaxed">
            Partner broker teregulasi dan terpercaya yang direkomendasikan oleh Kinetic Family untuk trading yang aman
          </p>
        </div>

        {/* Enhanced Brokers Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {brokers.map((broker, index) => (
            <div
              key={index}
              className={`group relative bg-slate-900/50 backdrop-blur-sm border-2 border-slate-700/40 rounded-3xl p-8 hover:bg-slate-800/60 hover:border-slate-600/50 transition-all duration-300 hover:scale-103 hover:${broker.shadowColor} hover:shadow-2xl`}
            >
              {/* Enhanced background glow */}
              <div className={`absolute inset-0 bg-gradient-to-br ${broker.gradient} opacity-0 group-hover:opacity-8 rounded-3xl transition-opacity duration-500`}></div>
              
              {/* Badge */}
              {broker.badge && (
                <div className={`absolute -top-3 left-1/2 transform -translate-x-1/2 bg-gradient-to-r ${broker.gradient} text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg`}>
                  {broker.badge}
                </div>
              )}
              
              <div className="relative z-10">
                {/* Enhanced Header */}
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-3xl font-black text-white group-hover:text-cyan-100 transition-colors duration-300">
                    {broker.name}
                  </h3>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1">
                      {renderStars(broker.rating)}
                    </div>
                    <span className="text-yellow-400 font-bold text-lg bg-slate-800/50 px-3 py-1 rounded-full">
                      {broker.rating}
                    </span>
                  </div>
                </div>

                {/* Enhanced Description */}
                <p className="text-slate-400 text-lg mb-8 leading-relaxed group-hover:text-slate-300 transition-colors duration-300">
                  {broker.description}
                </p>

                {/* Enhanced Features */}
                <div className="space-y-4 mb-10">
                  {broker.features.map((feature, featureIndex) => (
                    <div key={featureIndex} className="flex items-center gap-4 group/feature">
                      <div className={`w-8 h-8 bg-gradient-to-r ${broker.gradient} rounded-full flex items-center justify-center shadow-lg group-hover/feature:scale-110 transition-transform duration-300`}>
                        <CheckCircle className="w-5 h-5 text-white" />
                      </div>
                      <span className="text-slate-300 font-medium group-hover/feature:text-white transition-colors duration-300">
                        {feature}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Enhanced CTA Button */}
                <a 
                  href={
                    broker.name === 'Exness' ? 'https://one.exnessonelink.com/a/euzubx76s8' :
                    broker.name === 'Vantage' ? 'https://www.vantagemarkets.com/' :
                    broker.name === 'Finex' ? 'https://www.finexfx.com/' :
                    '#'
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`block w-full bg-gradient-to-r ${broker.gradient} hover:shadow-2xl hover:${broker.shadowColor} text-white font-bold py-5 px-8 rounded-2xl text-lg transition-all duration-300 hover:scale-105 group/button overflow-hidden relative`}
                >
                  {/* Button glow effect */}
                  <div className={`absolute inset-0 bg-gradient-to-r ${broker.gradient} opacity-20 blur-xl group-hover/button:blur-2xl transition-all duration-300`}></div>
                  
                  <div className="relative flex items-center justify-center gap-3">
                    <Globe className="w-6 h-6 group-hover:rotate-180 transition-transform duration-500" />
                    <span>DAFTAR SEKARANG</span>
                  </div>
                </a>
              </div>

              {/* Enhanced decorative elements */}
              <div className="absolute top-6 right-6 w-4 h-4 border-t-2 border-r-2 border-cyan-400/30 group-hover:border-cyan-400/70 transition-colors duration-300"></div>
              <div className="absolute bottom-6 left-6 w-4 h-4 border-b-2 border-l-2 border-blue-400/30 group-hover:border-blue-400/70 transition-colors duration-300"></div>
              
              {/* Enhanced bottom glow line */}
              <div className={`absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r ${broker.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-b-3xl`}></div>
            </div>
          ))}
        </div>

        {/* Trust Indicators */}
        <div className="mt-20 text-center">
          <div className="inline-flex items-center gap-8 bg-slate-900/40 backdrop-blur-sm border border-slate-700/30 rounded-2xl px-8 py-6">
            <div className="flex items-center gap-3">
              <Shield className="w-8 h-8 text-green-400" />
              <div>
                <div className="text-white font-bold">Regulated</div>
                <div className="text-slate-400 text-sm">Global Standards</div>
              </div>
            </div>
            <div className="w-px h-12 bg-slate-600"></div>
            <div className="flex items-center gap-3">
              <Award className="w-8 h-8 text-yellow-400" />
              <div>
                <div className="text-white font-bold">Award Winning</div>
                <div className="text-slate-400 text-sm">Industry Leaders</div>
              </div>
            </div>
            <div className="w-px h-12 bg-slate-600"></div>
            <div className="flex items-center gap-3">
              <Zap className="w-8 h-8 text-purple-400" />
              <div>
                <div className="text-white font-bold">Lightning Fast</div>
                <div className="text-slate-400 text-sm">0.1ms Execution</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default BrokerSection;