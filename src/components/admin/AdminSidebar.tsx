import React from 'react';
import { Shield, ChevronRight } from 'lucide-react';
import '../../styles/admin-glass.css';

interface MenuItem {
  id: string;
  label: string;
  icon: React.ComponentType<any>;
}

interface AdminSidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  isCollapsed: boolean;
  menuItems: MenuItem[];
}

const AdminSidebar: React.FC<AdminSidebarProps> = ({
  activeTab,
  onTabChange,
  isCollapsed,
  menuItems
}) => {
  if (isCollapsed) {
    return null; // Sidebar completely hidden when collapsed
  }

  return (
    <div className="fixed left-0 top-0 h-full w-80 z-40">
      {/* Glass Sidebar Background */}
      <div className="admin-glass-sidebar absolute inset-0">
        {/* Subtle Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="h-full w-full" style={{
            backgroundImage: `linear-gradient(rgba(79, 157, 222, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(79, 157, 222, 0.1) 1px, transparent 1px)`,
            backgroundSize: '20px 20px'
          }} />
        </div>

        {/* Content */}
        <div className="relative h-full flex flex-col overflow-hidden admin-glass-scrollbar">
          {/* Glass Header */}
          <div className="p-6 border-b border-white/30">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg">
                <Shield className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-slate-800">KINETIC FAMILY</h1>
                <p className="text-blue-600 text-xs font-semibold">Admin Control Center</p>
              </div>
            </div>
          </div>

          {/* Navigation Menu */}
          <div className="flex-1 p-4 space-y-2 overflow-y-auto admin-glass-scrollbar">
            {menuItems.map((item, index) => {
              const IconComponent = item.icon;
              const isActive = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => onTabChange(item.id)}
                  className={`admin-sidebar-item w-full flex items-center gap-3 text-left transition-all duration-300 ${
                    isActive ? 'active' : ''
                  }`}
                >
                  {/* Icon */}
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-300 ${
                    isActive
                      ? 'bg-white text-blue-600'
                      : 'bg-white/40 text-slate-600'
                  }`}>
                    <IconComponent className="w-5 h-5" />
                  </div>

                  <div className="flex-1">
                    <span className={`font-semibold text-sm ${isActive ? 'text-white' : 'text-slate-700'}`}>{item.label}</span>
                  </div>

                  {/* Arrow */}
                  <ChevronRight className={`w-4 h-4 transition-all duration-300 ${
                    isActive ? 'text-white' : 'text-slate-500'
                  }`} />
                </button>
              );
            })}
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-white/30">
            <div className="bg-white/30 rounded-xl p-3 border border-white/40">
              <div className="text-center">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center mx-auto mb-2 shadow-md">
                  <Shield className="w-5 h-5 text-white" />
                </div>
                <p className="text-slate-800 font-semibold text-xs">Admin Access</p>
                <p className="text-slate-600 text-[10px]">Full System Control</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminSidebar;