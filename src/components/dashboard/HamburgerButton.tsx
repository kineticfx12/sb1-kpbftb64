import React from 'react';
import { Menu } from 'lucide-react';
import { useSidebar } from '../../contexts/SidebarContext';

const HamburgerButton: React.FC = () => {
  const { isExpanded, toggleSidebar, isMobile } = useSidebar();

  // Show hamburger button when:
  // 1. On mobile (always)
  // 2. On desktop when sidebar is hidden
  const shouldShow = isMobile || !isExpanded;

  if (!shouldShow) return null;

  return (
    <button
      onClick={toggleSidebar}
      className="fixed top-4 left-4 z-[60] p-3 bg-slate-900/90 backdrop-blur-sm border border-cyan-400/30 rounded-xl text-cyan-400 hover:text-cyan-300 hover:bg-slate-800/90 transition-all duration-300 hover:scale-110 shadow-lg shadow-cyan-500/20"
      title="Toggle Menu"
    >
      <Menu className="w-6 h-6" />
    </button>
  );
};

export default HamburgerButton;