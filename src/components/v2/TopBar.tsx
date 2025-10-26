import React, { useState } from 'react';
import { Menu, X, Home, BookOpen, BarChart3, Users, Book, Calendar as CalendarIcon, Award, Headphones, ArrowLeft, TrendingUp } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

interface TopBarProps {
  userEmail?: string;
}

const TopBar: React.FC<TopBarProps> = ({ userEmail }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard-v2', icon: Home },
    { name: 'Journal', path: '/dashboard-v2/journal', icon: BookOpen },
    { name: 'Statistics', path: '/dashboard-v2/statistics', icon: BarChart3 },
    { name: 'Affiliate', path: '/dashboard-v2/affiliate', icon: Users },
    { name: 'Playbooks', path: '/dashboard-v2/playbooks', icon: Book },
    { name: 'Calendar', path: '/dashboard-v2/calendar', icon: CalendarIcon },
    { name: 'KFP', path: '/dashboard-v2/kfp', icon: Award },
    { name: 'Payout Proof', path: '/dashboard-v2/payout-proof', icon: TrendingUp },
    { name: 'Support', path: '/dashboard-v2/support', icon: Headphones },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <>
      <nav className="glass sticky top-0 z-50 animate-fade-in">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-14">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-sm">K12</span>
              </div>
              <div className="hidden md:block">
                <h1 className="text-sm font-bold text-slate-800">Kinetic Family</h1>
              </div>
            </div>

            <div className="hidden lg:flex items-center gap-1">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path);
                return (
                  <button
                    key={item.path}
                    onClick={() => navigate(item.path)}
                    title={item.name}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all duration-300 ${
                      active
                        ? 'bg-white/60 text-blue-600 font-semibold shadow-md'
                        : 'text-slate-700 hover:bg-white/40 hover:text-blue-600'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-xs font-medium">{item.name}</span>
                  </button>
                );
              })}
            </div>

            <div className="hidden lg:flex items-center gap-3">
              <button
                onClick={() => navigate('/member-area')}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/40 hover:bg-white/60 text-slate-700 hover:text-blue-600 transition-all duration-300 shadow-sm hover:shadow-md"
                title="Back to Main Dashboard"
              >
                <ArrowLeft className="w-4 h-4" />
                <span className="text-xs font-medium">Main Dashboard</span>
              </button>
              <div className="text-right">
                <p className="text-xs font-semibold text-slate-800">{userEmail || 'User'}</p>
                <p className="text-[10px] text-slate-600">Priority</p>
              </div>
              <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-xs">
                  {userEmail?.charAt(0).toUpperCase() || 'U'}
                </span>
              </div>
            </div>

            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg hover:bg-white/40 transition-colors"
            >
              {isMobileMenuOpen ? (
                <X className="w-5 h-5 text-slate-800" />
              ) : (
                <Menu className="w-5 h-5 text-slate-800" />
              )}
            </button>
          </div>
        </div>
      </nav>

      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-40 pt-16">
          <div
            className="absolute inset-0 bg-black/20 backdrop-blur-sm"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div className="glass-modal relative m-4 p-4 animate-slide-in">
            <div className="flex flex-col gap-2">
              <button
                onClick={() => {
                  navigate('/member-area');
                  setIsMobileMenuOpen(false);
                }}
                className="flex items-center gap-3 px-4 py-3 rounded-xl bg-blue-50 text-blue-600 font-semibold border-2 border-blue-200"
              >
                <ArrowLeft className="w-5 h-5" />
                <span className="font-medium">Back to Main Dashboard</span>
              </button>

              <div className="my-2 border-t border-white/40"></div>

              {menuItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path);
                return (
                  <button
                    key={item.path}
                    onClick={() => {
                      navigate(item.path);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${
                      active
                        ? 'bg-white/60 text-blue-600 font-semibold shadow-md'
                        : 'text-slate-700 hover:bg-white/40'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{item.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default TopBar;
