import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

interface MonthlyPerformanceChartProps {
  userId: string;
}

const MonthlyPerformanceChart: React.FC<MonthlyPerformanceChartProps> = ({ userId }) => {
  const [chartData, setChartData] = useState<{ month: string; profit: number; trades: number }[]>([]);
  const [maxProfit, setMaxProfit] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data: positions, error } = await supabase
          .from('mt5_positions')
          .select('open_time, profit')
          .eq('user_id', userId);

        if (error) {
          console.error('Error fetching monthly performance:', error);
          return;
        }

        if (!positions || positions.length === 0) {
          setChartData([]);
          return;
        }

        const monthlyMap = new Map<string, { profit: number; trades: number }>();

        positions.forEach((pos) => {
          const date = new Date(pos.open_time);
          const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
          const current = monthlyMap.get(monthKey) || { profit: 0, trades: 0 };
          monthlyMap.set(monthKey, {
            profit: current.profit + (pos.profit || 0),
            trades: current.trades + 1
          });
        });

        const sortedData = Array.from(monthlyMap.entries())
          .map(([month, data]) => ({
            month: new Date(month + '-01').toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
            profit: data.profit,
            trades: data.trades
          }))
          .sort((a, b) => a.month.localeCompare(b.month))
          .slice(-6);

        setChartData(sortedData);

        if (sortedData.length > 0) {
          setMaxProfit(Math.max(...sortedData.map(d => Math.abs(d.profit))));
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
        No monthly data available
      </div>
    );
  }

  return (
    <div className="h-64 flex flex-col">
      <div className="flex-1 flex items-end justify-around gap-2 px-2">
        {chartData.map((item, index) => {
          const isPositive = item.profit >= 0;
          const height = (Math.abs(item.profit) / maxProfit) * 100;

          return (
            <div key={index} className="flex-1 flex flex-col items-center gap-2">
              <div className="flex-1 flex items-end justify-center w-full">
                <div
                  className={`w-full rounded-t shadow-lg transition-all hover:opacity-80 ${
                    isPositive
                      ? 'bg-gradient-to-t from-blue-500 to-blue-400'
                      : 'bg-gradient-to-t from-red-500 to-red-400'
                  }`}
                  style={{
                    height: `${Math.max(height, 5)}%`,
                    minHeight: '20px'
                  }}
                  title={`${item.month}: $${item.profit.toFixed(2)} (${item.trades} trades)`}
                >
                  <div className="text-xs text-white font-semibold text-center pt-1">
                    {item.trades}
                  </div>
                </div>
              </div>
              <div className="text-center">
                <div className="text-xs font-medium text-slate-700">{item.month}</div>
                <div className={`text-xs font-bold ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                  ${Math.abs(item.profit).toFixed(0)}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MonthlyPerformanceChart;
