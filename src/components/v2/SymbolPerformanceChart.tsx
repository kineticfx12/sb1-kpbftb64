import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

interface SymbolPerformanceChartProps {
  userId: string;
}

interface SymbolData {
  symbol: string;
  profit: number;
  trades: number;
  winRate: number;
}

const SymbolPerformanceChart: React.FC<SymbolPerformanceChartProps> = ({ userId }) => {
  const [chartData, setChartData] = useState<SymbolData[]>([]);
  const [maxProfit, setMaxProfit] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data: positions, error } = await supabase
          .from('mt5_positions')
          .select('symbol, profit')
          .eq('user_id', userId);

        if (error) {
          console.error('Error fetching symbol performance:', error);
          return;
        }

        if (!positions || positions.length === 0) {
          setChartData([]);
          return;
        }

        const symbolMap = new Map<string, { profit: number; trades: number; wins: number }>();

        positions.forEach((pos) => {
          const symbol = pos.symbol || 'Unknown';
          const current = symbolMap.get(symbol) || { profit: 0, trades: 0, wins: 0 };
          symbolMap.set(symbol, {
            profit: current.profit + (pos.profit || 0),
            trades: current.trades + 1,
            wins: current.wins + (pos.profit > 0 ? 1 : 0)
          });
        });

        const sortedData = Array.from(symbolMap.entries())
          .map(([symbol, data]) => ({
            symbol,
            profit: data.profit,
            trades: data.trades,
            winRate: (data.wins / data.trades) * 100
          }))
          .sort((a, b) => Math.abs(b.profit) - Math.abs(a.profit))
          .slice(0, 5);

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
        No symbol data available
      </div>
    );
  }

  return (
    <div className="h-64 flex flex-col justify-center gap-3 px-4">
      {chartData.map((item, index) => {
        const isPositive = item.profit >= 0;
        const width = (Math.abs(item.profit) / maxProfit) * 100;

        return (
          <div key={index} className="flex items-center gap-3">
            <div className="w-20 text-sm font-medium text-slate-700 text-right">
              {item.symbol}
            </div>
            <div className="flex-1 relative">
              <div
                className={`h-8 rounded shadow-md transition-all hover:opacity-80 ${
                  isPositive
                    ? 'bg-gradient-to-r from-green-500 to-green-400'
                    : 'bg-gradient-to-r from-red-500 to-red-400'
                }`}
                style={{ width: `${Math.max(width, 10)}%` }}
                title={`${item.symbol}: $${item.profit.toFixed(2)} (${item.trades} trades, ${item.winRate.toFixed(1)}% win rate)`}
              >
                <div className="h-full flex items-center px-2 text-xs text-white font-semibold">
                  {item.trades} trades
                </div>
              </div>
            </div>
            <div className="w-24 text-right">
              <div className={`text-sm font-bold ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                {isPositive ? '+' : ''}${item.profit.toFixed(0)}
              </div>
              <div className="text-xs text-slate-500">
                {item.winRate.toFixed(0)}% WR
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default SymbolPerformanceChart;
