import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

interface TradeTypeDistributionChartProps {
  userId: string;
}

const TradeTypeDistributionChart: React.FC<TradeTypeDistributionChartProps> = ({ userId }) => {
  const [buyTrades, setBuyTrades] = useState(0);
  const [sellTrades, setSellTrades] = useState(0);
  const [buyProfit, setBuyProfit] = useState(0);
  const [sellProfit, setSellProfit] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data: positions, error } = await supabase
          .from('mt5_positions')
          .select('type, profit')
          .eq('user_id', userId);

        if (error) {
          console.error('Error fetching trade type distribution:', error);
          return;
        }

        if (!positions || positions.length === 0) {
          return;
        }

        let buyCount = 0;
        let sellCount = 0;
        let buyProf = 0;
        let sellProf = 0;

        positions.forEach((pos) => {
          const type = (pos.type || '').toLowerCase();
          if (type === 'buy' || type === 'in') {
            buyCount++;
            buyProf += pos.profit || 0;
          } else if (type === 'sell' || type === 'out') {
            sellCount++;
            sellProf += pos.profit || 0;
          }
        });

        setBuyTrades(buyCount);
        setSellTrades(sellCount);
        setBuyProfit(buyProf);
        setSellProfit(sellProf);
      } catch (err) {
        console.error('Error in fetchData:', err);
      }
    };

    fetchData();
  }, [userId]);

  const totalTrades = buyTrades + sellTrades;
  const buyPercentage = totalTrades > 0 ? (buyTrades / totalTrades) * 100 : 0;
  const sellPercentage = totalTrades > 0 ? (sellTrades / totalTrades) * 100 : 0;

  if (totalTrades === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-500">
        No trade type data available
      </div>
    );
  }

  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const buyStrokeDashoffset = circumference - (buyPercentage / 100) * circumference;
  const sellStrokeDashoffset = circumference - (sellPercentage / 100) * circumference;

  return (
    <div className="h-64 flex items-center justify-center gap-8">
      <div className="relative" style={{ width: '200px', height: '200px' }}>
        <svg width="200" height="200" className="transform -rotate-90">
          <circle
            cx="100"
            cy="100"
            r={radius}
            fill="none"
            stroke="#e5e7eb"
            strokeWidth="30"
          />
          <circle
            cx="100"
            cy="100"
            r={radius}
            fill="none"
            stroke="#3b82f6"
            strokeWidth="30"
            strokeDasharray={circumference}
            strokeDashoffset={buyStrokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-500"
          />
          <circle
            cx="100"
            cy="100"
            r={radius}
            fill="none"
            stroke="#f59e0b"
            strokeWidth="30"
            strokeDasharray={circumference}
            strokeDashoffset={sellStrokeDashoffset}
            strokeLinecap="round"
            style={{ strokeDashoffset: buyStrokeDashoffset + sellStrokeDashoffset }}
            className="transition-all duration-500"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="text-3xl font-bold text-slate-800">{totalTrades}</div>
          <div className="text-sm text-slate-500">Total Trades</div>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <div className="w-4 h-4 rounded bg-blue-500"></div>
          <div>
            <div className="text-sm font-medium text-slate-700">Buy Trades</div>
            <div className="text-lg font-bold text-blue-600">{buyTrades} ({buyPercentage.toFixed(1)}%)</div>
            <div className={`text-xs ${buyProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              P&L: ${buyProfit.toFixed(2)}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-4 h-4 rounded bg-amber-500"></div>
          <div>
            <div className="text-sm font-medium text-slate-700">Sell Trades</div>
            <div className="text-lg font-bold text-amber-600">{sellTrades} ({sellPercentage.toFixed(1)}%)</div>
            <div className={`text-xs ${sellProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              P&L: ${sellProfit.toFixed(2)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TradeTypeDistributionChart;
