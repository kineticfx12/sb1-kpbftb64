import React, { useState } from 'react';
import { FileText, BarChart3 } from 'lucide-react';
import ResourceManager from './admin/ResourceManager';

const AdminResourceManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'menu' | 'manager'>('menu');

  const renderContent = () => {
    switch (activeTab) {
      case 'manager':
        return <ResourceManager onBack={() => setActiveTab('menu')} />;
      default:
        return (
          <div className="space-y-8">
            {/* Header */}
            <div className="text-center">
              <h1 className="text-3xl font-bold text-white mb-2">Resource Management</h1>
              <p className="text-slate-400">Kelola semua konten resource untuk member area</p>
            </div>

            {/* Resource Editor Access */}
            <div className="max-w-2xl mx-auto">
              <div
                onClick={() => setActiveTab('manager')}
                className="group bg-gradient-to-br from-cyan-500/10 to-blue-500/10 backdrop-blur-sm border border-cyan-500/20 rounded-2xl p-8 cursor-pointer hover:border-cyan-400/50 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-cyan-500/20 animate-slide-up"
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="w-16 h-16 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <FileText className="w-8 h-8 text-white" />
                  </div>
                  <div className="w-6 h-6 text-slate-400 group-hover:text-white group-hover:translate-x-1 transition-all duration-300">→</div>
                </div>
                
                <div>
                  <h3 className="text-2xl font-bold text-white mb-3 group-hover:text-cyan-100 transition-colors duration-300">
                    Resource Manager
                  </h3>
                  <p className="text-slate-400 leading-relaxed group-hover:text-slate-300 transition-colors duration-300">
                    Kelola semua resource dengan editor visual seperti Canva - Weekly, Daily, Research, dan Modules
                  </p>
                </div>

                {/* Hover glow line */}
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 to-blue-600 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-b-2xl"></div>
              </div>
            </div>
            {/* Quick Stats */}
            <div className="bg-gradient-to-br from-slate-900/80 to-slate-800/60 backdrop-blur-sm border border-slate-600/40 rounded-2xl p-8 animate-slide-up" style={{ animationDelay: '0.4s' }}>
              <div className="text-center">
                <FileText className="w-12 h-12 text-cyan-400 mx-auto mb-4" />
                <h3 className="text-2xl font-bold text-white mb-4">Resource Management Dashboard</h3>
                <p className="text-slate-300 text-lg leading-relaxed max-w-3xl mx-auto">
                  Kelola semua konten resource yang akan diakses oleh member. Pastikan konten selalu update 
                  dan berkualitas untuk memberikan value terbaik kepada member Kinetic Family.
                </p>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="space-y-8">
      {renderContent()}
    </div>
  );
};

export default AdminResourceManagement;