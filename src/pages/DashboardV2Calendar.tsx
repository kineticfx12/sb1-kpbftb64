import React, { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, RefreshCw } from 'lucide-react';
import { supabase } from '../lib/supabase';
import CalendarHeatmap from '../components/v2/CalendarHeatmap';
import '../styles/dashboardv2.css';

interface DayData {
  date: string;
  profit: number;
  trades: number;
  winRate: number;
}

const DashboardV2Calendar: React.FC = () => {
  const [calendarData, setCalendarData] = useState<DayData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadCalendarData();
  }, []);

  const loadCalendarData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const userEmail = localStorage.getItem('userEmail');
      if (!userEmail) {
        throw new Error('User email not found');
      }

      const { data: member } = await supabase
        .from('members')
        .select('id')
        .eq('email', userEmail)
        .single();

      if (!member) {
        throw new Error('Member not found');
      }

      const { data: journalData, error: journalError } = await supabase
        .from('mt5_positions')
        .select('close_time, profit')
        .eq('user_id', member.id)
        .not('close_time', 'is', null)
        .order('close_time', { ascending: true });

      if (journalError) throw journalError;

      console.log('[Calendar] Loaded', journalData?.length || 0, 'positions from mt5_positions');

      const groupedData = new Map<string, { profit: number; trades: number; wins: number }>();

      journalData?.forEach(entry => {
        if (!entry.close_time) return;

        const closeDate = new Date(entry.close_time);
        const dateStr = closeDate.toISOString().split('T')[0];

        const existing = groupedData.get(dateStr) || { profit: 0, trades: 0, wins: 0 };

        existing.profit += entry.profit || 0;
        existing.trades += 1;
        if ((entry.profit || 0) > 0) {
          existing.wins += 1;
        }

        groupedData.set(dateStr, existing);
      });

      console.log('[Calendar] Grouped into', groupedData.size, 'unique dates');

      const formattedData: DayData[] = Array.from(groupedData.entries()).map(([date, data]) => ({
        date,
        profit: data.profit,
        trades: data.trades,
        winRate: data.trades > 0 ? (data.wins / data.trades) * 100 : 0,
      }));

      console.log('[Calendar] Sample dates:', formattedData.slice(0, 5).map(d => `${d.date}: ${d.trades} trades, $${d.profit}`));

      setCalendarData(formattedData);
    } catch (err) {
      console.error('Error loading calendar data:', err);
      setError(err instanceof Error ? err.message : 'Failed to load calendar data');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-96 v2-animate-fade">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600 font-medium">Loading calendar data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6 v2-animate-fade">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Trading Calendar</h1>
          <p className="text-slate-600 mt-1">View your trading performance over time</p>
        </div>

        <div className="v2-glass-card min-h-96 flex items-center justify-center">
          <div className="text-center">
            <CalendarIcon className="w-16 h-16 text-red-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-slate-800 mb-2">Error Loading Data</h3>
            <p className="text-slate-600 mb-4">{error}</p>
            <button
              onClick={loadCalendarData}
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-semibold transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (calendarData.length === 0) {
    return (
      <div className="space-y-6 v2-animate-fade">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Trading Calendar</h1>
          <p className="text-slate-600 mt-1">View your trading performance over time</p>
        </div>

        <div className="v2-glass-card min-h-96 flex items-center justify-center">
          <div className="text-center">
            <CalendarIcon className="w-16 h-16 text-slate-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-slate-800 mb-2">No Trading Data Yet</h3>
            <p className="text-slate-600 mb-4">
              Upload your MT5 trading history to see your calendar heatmap
            </p>
            <button
              onClick={() => window.location.href = '/dashboard-v2/journal'}
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-semibold transition-colors"
            >
              Go to Journal
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 v2-animate-fade">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Trading Calendar</h1>
          <p className="text-slate-600 mt-1">View your trading performance over time</p>
        </div>
        <button
          onClick={loadCalendarData}
          className="p-2 rounded-lg bg-white/50 hover:bg-white/70 border border-slate-200 transition-colors"
          title="Refresh data"
        >
          <RefreshCw className="w-5 h-5 text-slate-700" />
        </button>
      </div>

      <CalendarHeatmap data={calendarData} />
    </div>
  );
};

export default DashboardV2Calendar;
