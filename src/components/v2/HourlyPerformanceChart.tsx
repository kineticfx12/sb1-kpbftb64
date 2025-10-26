import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

interface HourlyPerformanceChartProps {
  userId: string;
}

const HourlyPerformanceChart: React.FC<HourlyPerformanceChartProps> = ({ userId }) => {
  const [hourlyData, setHourlyData] = useState<{ hour: number; profit: number; trades: number }[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data: positions, error } = await supabase
          .from('mt5_positions')
          .select('open_time, profit')
          .eq('user_id', userId);

        if (error) {
          console.error('Error fetching hourly performance:', error);
          return;
        }

        if (!positions || positions.length === 0) {
          setHourlyData([]);
          return;
        }

        const hourlyMap = new Map<number, { profit: number; trades: number }>();

        for (let i = 0; i < 24; i++) {
          hourlyMap.set(i, { profit: 0, trades: 0 });
        }

        positions.forEach((pos) => {
          const hour = new Date(pos.open_time).getHours();
          const current = hourlyMap.get(hour)!;
          hourlyMap.set(hour, {
            profit: current.profit + (pos.profit || 0),
            trades: current.trades + 1
          });
        });

        const data = Array.from(hourlyMap.entries())
          .map(([hour, data]) => ({ hour, profit: data.profit, trades: data.trades }));

        setHourlyData(data);
      } catch (err) {
        console.error('Error in fetchData:', err);
      }
    };

    fetchData();
  }, [userId]);

  if (hourlyData.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-500">
        No hourly data available
      </div>
    );
  }

  const maxProfit = Math.max(...hourlyData.map(d => Math.abs(d.profit)));
  const maxTrades = Math.max(...hourlyData.map(d => d.trades));

  return (
    <div className="h-64 overflow-x-auto">
      <div className="min-w-[600px] h-full flex items-end justify-around gap-1 px-2">
        {hourlyData.map((item, index) => {
          const isPositive = item.profit >= 0;
          const height = maxProfit > 0 ? (Math.abs(item.profit) / maxProfit) * 80 : 0;
          const opacity = maxTrades > 0 ? 0.3 + (item.trades / maxTrades) * 0.7 : 0.3;

          return (
            <div key={index} className="flex-1 flex flex-col items-center gap-1">
              <div className="flex-1 flex items-end justify-center w-full">
                {item.trades > 0 ? (
                  <div
                    className={`w-full rounded-t transition-all ${
                      isPositive
                        ? 'bg-gradient-to-t from-green-500 to-green-400'
                        : 'bg-gradient-to-t from-red-500 to-red-400'
                    }`}
                    style={{
                      height: `${Math.max(height, 10)}%`,
                      opacity,
                      minHeight: '8px'
                    }}
                    title={`${item.hour}:00 - $${item.profit.toFixed(2)} (${item.trades} trades)`}
                  ></div>
                ) : (
                  <div className="w-full h-1 bg-slate-200 rounded"></div>
                )}
              </div>
              <span className="text-xs text-slate-500">
                {item.hour}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default HourlyPerformanceChart;
