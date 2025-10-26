import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, Zap, Shield } from 'lucide-react';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      scrolled ? 'py-2' : 'py-4'
    }`}>
      <div className="max-w-7xl mx-auto px-4">
        <div className={`bg-slate-900/80 backdrop-blur-xl rounded-full px-8 py-4 shadow-2xl border transition-all duration-300 ${
          scrolled 
            ? 'border-cyan-400/40 shadow-cyan-500/20' 
            : 'border-slate-700/50'
        }`}>
          <div className="flex items-center justify-between">
            {/* Enhanced Logo */}
            <div className="flex items-center gap-3">
              <Link to="/" className="flex items-center gap-3 group">
                <div className="w-12 h-12 bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-cyan-400/30 group-hover:shadow-cyan-400/50 group-hover:scale-110 transition-all duration-300">
                  <Zap className="w-7 h-7 text-white" />
                </div>
                <h1 className="text-xl md:text-2xl font-black uppercase tracking-wider bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 bg-clip-text text-transparent group-hover:scale-105 transition-transform duration-300">
                  KINETIC FAMILY
                </h1>
              </Link>
            </div>

            {/* Enhanced Desktop Menu */}
            <div className="hidden lg:flex items-center space-x-6">
              <Link 
                to="/" 
                className="group relative bg-slate-700/50 hover:bg-slate-600/60 text-white px-6 py-3 rounded-full text-sm font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-slate-500/25"
              >
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-cyan-400 rounded-full group-hover:animate-pulse"></div>
                  <span>Home</span>
                </div>
              </Link>
              
              <Link 
                to="/member-area" 
                className="group relative bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 hover:from-cyan-300 hover:via-blue-400 hover:to-purple-500 text-white px-8 py-3 rounded-full text-sm font-bold transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-cyan-500/50 overflow-hidden"
              >
                {/* Button glow effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-400/20 to-purple-600/20 blur-xl group-hover:blur-2xl transition-all duration-300"></div>
                
                <div className="relative flex items-center gap-2">
                  <Shield className="w-5 h-5 group-hover:rotate-12 transition-transform duration-300" />
                  <span>Member Elite</span>
                </div>
              </Link>
            </div>

            {/* Enhanced Mobile Menu Button */}
            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="lg:hidden relative w-12 h-12 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-xl flex items-center justify-center text-white hover:scale-110 transition-all duration-300 shadow-lg shadow-cyan-400/30"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>

          {/* Enhanced Mobile Menu */}
          {isMenuOpen && (
            <div className="lg:hidden mt-6 pt-6 border-t border-slate-700/50">
              <div className="flex flex-col space-y-4">
                <Link 
                  to="/" 
                  className="group bg-slate-700/50 hover:bg-slate-600/60 text-white px-6 py-4 rounded-2xl text-sm font-semibold transition-all duration-300 hover:scale-105 text-center"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-2 h-2 bg-cyan-400 rounded-full group-hover:animate-pulse"></div>
                    <span>Home</span>
                  </div>
                </Link>
                
                <Link 
                  to="/member-area" 
                  className="group bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 hover:from-cyan-300 hover:via-blue-400 hover:to-purple-500 text-white px-8 py-4 rounded-2xl text-sm font-bold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-cyan-500/50 text-center"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <div className="flex items-center justify-center gap-2">
                    <Shield className="w-5 h-5 group-hover:rotate-12 transition-transform duration-300" />
                    <span>Member Elite</span>
                  </div>
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;