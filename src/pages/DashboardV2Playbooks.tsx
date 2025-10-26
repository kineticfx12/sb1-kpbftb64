import React, { useState, useEffect } from 'react';
import { Plus, Search, Book } from 'lucide-react';
import { supabase } from '../lib/supabase';
import '../styles/dashboardv2.css';

interface Playbook {
  id: string;
  title: string;
  description: string;
  image_url: string;
  created_at: string;
}

const DashboardV2Playbooks: React.FC = () => {
  const [playbooks, setPlaybooks] = useState<Playbook[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadPlaybooks();
  }, []);

  const loadPlaybooks = async () => {
    try {
      const userEmail = localStorage.getItem('userEmail');
      if (!userEmail) return;

      const { data: member } = await supabase
        .from('members')
        .select('id')
        .eq('email', userEmail)
        .single();

      if (!member) return;

      const { data, error } = await supabase
        .from('playbooks')
        .select('*')
        .eq('user_id', member.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setPlaybooks(data || []);
    } catch (error) {
      console.error('Error loading playbooks:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredPlaybooks = playbooks.filter(pb =>
    pb.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-4 sm:space-y-6 v2-animate-fade">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-0">
        <div>
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-slate-800">Trading Playbooks</h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1">Save and organize your trading strategies</p>
        </div>
        <button className="v2-btn v2-btn-primary flex items-center gap-2 w-full sm:w-auto text-sm">
          <Plus className="w-4 h-4" />
          New Playbook
        </button>
      </div>

      <div className="v2-glass-card">
        <div className="relative mb-4 sm:mb-6">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search playbooks..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="v2-input pl-10 text-sm sm:text-base"
          />
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="w-12 h-12 border-4 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : filteredPlaybooks.length === 0 ? (
          <div className="text-center py-12">
            <Book className="w-16 h-16 text-slate-400 mx-auto mb-4" />
            <p className="text-slate-600 mb-2">No playbooks found</p>
            <p className="text-sm text-slate-500">Create your first playbook to get started</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {filteredPlaybooks.map((playbook) => (
              <div
                key={playbook.id}
                className="bg-white/40 rounded-xl p-4 border border-slate-200 hover:border-blue-300 transition-all duration-300 hover:shadow-lg cursor-pointer"
              >
                {playbook.image_url && (
                  <div className="w-full h-32 bg-slate-200 rounded-lg mb-3 overflow-hidden">
                    <img src={playbook.image_url} alt={playbook.title} className="w-full h-full object-cover" />
                  </div>
                )}
                <h3 className="text-sm sm:text-base font-semibold text-slate-800 mb-2">{playbook.title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 line-clamp-2">{playbook.description}</p>
                <p className="text-[10px] sm:text-xs text-slate-500 mt-3">
                  {new Date(playbook.created_at).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardV2Playbooks;
