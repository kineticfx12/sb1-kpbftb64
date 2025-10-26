import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

interface PipsDistributionChartProps {
  userId: string;
}

const PipsDistributionChart: React.FC<PipsDistributionChartProps> = ({ userId }) => {
  const [totalPips, setTotalPips] = useState(0);
  const [winningPips, setWinningPips] = useState(0);
  const [losingPips, setLosingPips] = useState(0);
  const [totalKFP, setTotalKFP] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch from kfp_summary for CORRECT KFP calculation
        const { data: summary, error: summaryError } = await supabase
          .from('kfp_summary')
          .select('total_winning_pips, total_losing_pips, total_kfp_points')
          .eq('user_id', userId)
          .single();

        if (summaryError) {
          console.error('Error fetching KFP summary:', summaryError);
          return;
        }

        if (!summary) {
          return;
        }

        const winning = summary.total_winning_pips || 0;
        const losing = summary.total_losing_pips || 0;
        const kfp = summary.total_kfp_points || 0;

        // Set values from kfp_summary (CORRECT calculation)
        setTotalPips(winning);
        setWinningPips(winning);
        setLosingPips(losing);
        setTotalKFP(kfp);
      } catch (err) {
        console.error('Error in fetchData:', err);
      }
    };

    fetchData();
  }, [userId]);

  const maxValue = Math.max(winningPips, losingPips) || 1;

  return (
    <div className="h-64 flex flex-col justify-center gap-6 px-6">
      <div className="text-center">
        <div className="text-4xl font-bold text-slate-800">
          {totalPips.toFixed(1)}
        </div>
        <div className="text-sm text-slate-500">Total Winning Pips</div>
      </div>

      <div className="space-y-4">
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-slate-700 font-medium">Winning Pips</span>
            <span className="text-green-600 font-bold">+{winningPips.toFixed(1)}</span>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-6 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-green-500 to-green-400 rounded-full transition-all duration-500 flex items-center justify-center text-xs text-white font-semibold"
              style={{ width: `${(winningPips / maxValue) * 100}%` }}
            >
              {winningPips > 0 && `${((winningPips / (winningPips + losingPips)) * 100).toFixed(0)}%`}
            </div>
          </div>
        </div>

        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-slate-700 font-medium">Losing Pips</span>
            <span className="text-red-600 font-bold">-{losingPips.toFixed(1)}</span>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-6 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-red-500 to-red-400 rounded-full transition-all duration-500 flex items-center justify-center text-xs text-white font-semibold"
              style={{ width: `${(losingPips / maxValue) * 100}%` }}
            >
              {losingPips > 0 && `${((losingPips / (winningPips + losingPips)) * 100).toFixed(0)}%`}
            </div>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-200">
          <div className="flex justify-between items-center">
            <span className="text-sm text-slate-700 font-medium">Total KFP</span>
            <span className="text-lg font-bold text-blue-600">{totalKFP.toFixed(1)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PipsDistributionChart;
