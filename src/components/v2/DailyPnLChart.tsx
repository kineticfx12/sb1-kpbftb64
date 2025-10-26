import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

interface DailyPnLChartProps {
  userId: string;
}

const DailyPnLChart: React.FC<DailyPnLChartProps> = ({ userId }) => {
  const [chartData, setChartData] = useState<{ date: string; pnl: number }[]>([]);
  const [maxPnL, setMaxPnL] = useState(0);
  const [minPnL, setMinPnL] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data: positions, error } = await supabase
          .from('mt5_positions')
          .select('open_time, profit')
          .eq('user_id', userId);

        if (error) {
          console.error('Error fetching daily PnL:', error);
          return;
        }

        if (!positions || positions.length === 0) {
          setChartData([]);
          return;
        }

        const dailyMap = new Map<string, number>();

        positions.forEach((pos) => {
          const date = new Date(pos.open_time).toISOString().split('T')[0];
          const currentPnL = dailyMap.get(date) || 0;
          dailyMap.set(date, currentPnL + (pos.profit || 0));
        });

        const sortedData = Array.from(dailyMap.entries())
          .map(([date, pnl]) => ({ date, pnl }))
          .sort((a, b) => a.date.localeCompare(b.date))
          .slice(-14);

        setChartData(sortedData);

        if (sortedData.length > 0) {
          const pnls = sortedData.map(d => d.pnl);
          setMaxPnL(Math.max(...pnls, 0));
          setMinPnL(Math.min(...pnls, 0));
        }
      } catch (err) {
        console.error('Error in fetchData:', err);
      }
    };

    fetchData();
  }, [userId]);

  if (chartData.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-500">
        No daily data available
      </div>
    );
  }

  const range = maxPnL - minPnL || 1;
  const zeroLine = maxPnL / range;

  return (
    <div className="h-64 flex flex-col">
      <div className="flex-1 flex items-end justify-around gap-1 px-2">
        {chartData.map((item, index) => {
          const isPositive = item.pnl >= 0;
          const height = (Math.abs(item.pnl) / Math.max(Math.abs(maxPnL), Math.abs(minPnL))) * 100;
          const day = new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

          return (
            <div key={index} className="flex-1 flex flex-col items-center gap-1">
              <div className="flex-1 flex items-end justify-center w-full relative">
                <div className="absolute bottom-1/2 w-full border-t border-dashed border-slate-300"></div>
                <div
                  className={`w-full rounded-t transition-all ${
                    isPositive
                      ? 'bg-gradient-to-t from-green-500 to-green-400'
                      : 'bg-gradient-to-b from-red-500 to-red-400'
                  }`}
                  style={{
                    height: `${height}%`,
                    minHeight: '4px',
                    transform: isPositive ? 'translateY(0)' : 'translateY(100%)',
                    marginTop: isPositive ? 'auto' : '0',
                    marginBottom: isPositive ? '50%' : 'auto'
                  }}
                  title={`${day}: $${item.pnl.toFixed(2)}`}
                ></div>
              </div>
              <span className="text-xs text-slate-600 transform -rotate-45 origin-left whitespace-nowrap mt-2">
                {day}
              </span>
            </div>
          );
        })}
      </div>
      <div className="mt-8 flex justify-between text-xs text-slate-500 px-2">
        <span>Last 14 Days</span>
        <span className="text-green-600">+${maxPnL.toFixed(0)}</span>
        <span className="text-red-600">${minPnL.toFixed(0)}</span>
      </div>
    </div>
  );
};

export default DailyPnLChart;
