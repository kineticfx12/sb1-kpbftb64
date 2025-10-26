import React from 'react';
import { TrendingDown, AlertTriangle } from 'lucide-react';
import { DrawdownData } from '../../utils/chartUtils';

interface DrawdownChartProps {
  data: DrawdownData[];
  title: string;
  isLoading?: boolean;
}

const DrawdownChart: React.FC<DrawdownChartProps> = ({ 
  data, 
  title, 
  isLoading = false 
}) => {
  if (isLoading) {
    return (
      <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6">
        <h3 className="text-lg font-bold text-white mb-4">{title}</h3>
        <div className="h-64 flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <div className="w-8 h-8 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-slate-400">Loading Data...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6">
        <h3 className="text-lg font-bold text-white mb-4">{title}</h3>
        <div className="h-64 flex items-center justify-center">
          <div className="text-center">
            <TrendingDown className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400">Tidak ada data tersedia</p>
            <p className="text-slate-500 text-sm">Tambahkan entry trading untuk melihat analisis drawdown</p>
          </div>
        </div>
      </div>
    );
  }

  // Calculate drawdown statistics
  const maxDrawdown = Math.max(...data.map(d => d.drawdown));
  const maxDrawdownPercent = Math.max(...data.map(d => d.drawdownPercent));
  const avgDrawdown = data.reduce((sum, d) => sum + d.drawdown, 0) / data.length;
  const currentDrawdown = data[data.length - 1]?.drawdown || 0;

  // Prepare chart data
  const minBalance = Math.min(...data.map(d => d.balance));
  const maxBalance = Math.max(...data.map(d => d.balance));
  const balanceRange = Math.max(maxBalance - minBalance, 1);

  const maxDrawdownValue = Math.max(...data.map(d => d.drawdown));
  const drawdownRange = Math.max(maxDrawdownValue, 1);

  return (
    <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6 hover:border-red-400/30 transition-all duration-300">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <TrendingDown className="w-5 h-5 text-cyan-400" />
          {title}
        </h3>
        <div className="text-right">
          <p className="text-2xl font-bold text-red-400">{maxDrawdownPercent.toFixed(1)}%</p>
          <p className="text-slate-400 text-sm">Max Drawdown</p>
        </div>
      </div>

      {/* Drawdown Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3">
          <p className="text-red-400 text-xs font-medium">Max Drawdown</p>
          <p className="text-red-400 text-lg font-bold">${maxDrawdown.toFixed(2)}</p>
        </div>
        <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-3">
          <p className="text-yellow-400 text-xs font-medium">Avg Drawdown</p>
          <p className="text-yellow-400 text-lg font-bold">${avgDrawdown.toFixed(2)}</p>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-3">
          <p className="text-blue-400 text-xs font-medium">Current DD</p>
          <p className="text-blue-400 text-lg font-bold">${currentDrawdown.toFixed(2)}</p>
        </div>
        <div className="bg-purple-500/10 border border-purple-500/20 rounded-xl p-3">
          <p className="text-purple-400 text-xs font-medium">Max DD %</p>
          <p className="text-purple-400 text-lg font-bold">{maxDrawdownPercent.toFixed(1)}%</p>
        </div>
      </div>

      {/* Dual Chart: Balance and Drawdown */}
      <div className="h-64 relative">
        <svg className="w-full h-full" viewBox="0 0 800 200">
          <defs>
            <linearGradient id="balanceGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.4"/>
              <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.1"/>
            </linearGradient>
            <linearGradient id="drawdownGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ef4444" stopOpacity="0.4"/>
              <stop offset="100%" stopColor="#ef4444" stopOpacity="0.1"/>
            </linearGradient>
            <filter id="drawdownGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
              <feMerge> 
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>
          
          {/* Grid lines */}
          {[0, 40, 80, 120, 160, 200].map(y => (
            <line key={y} x1="0" y1={y} x2="800" y2={y} stroke="#374151" strokeWidth="0.5" opacity="0.3" />
          ))}
          
          {/* Balance line and area */}
          {(() => {
            const balancePoints = data.map((point, index) => {
              const x = (index / Math.max(data.length - 1, 1)) * 780 + 10;
              const y = 180 - ((point.balance - minBalance) / balanceRange) * 160;
              return { x, y, point };
            });

            return (
              <>
                {/* Balance area */}
                <path
                  d={`M ${balancePoints[0].x} 180 ${balancePoints.map(p => `L ${p.x} ${p.y}`).join(' ')} L ${balancePoints[balancePoints.length - 1].x} 180 Z`}
                  fill="url(#balanceGradient)"
                />
                
                {/* Balance line */}
                <path
                  d={`M ${balancePoints.map(p => `${p.x} ${p.y}`).join(' L ')}`}
                  fill="none"
                  stroke="#06b6d4"
                  strokeWidth="2"
                  filter="url(#drawdownGlow)"
                />
                
                {/* Balance points */}
                {balancePoints.map((point, index) => (
                  <circle
                    key={`balance-${index}`}
                    cx={point.x}
                    cy={point.y}
                    r="3"
                    fill="#06b6d4"
                    stroke="#ffffff"
                    strokeWidth="1"
                    className="hover:r-5 transition-all duration-300 cursor-pointer"
                  >
                    <title>
                      {`Tanggal: ${new Date(point.point.date).toLocaleDateString('id-ID')}
Balance: $${point.point.balance.toFixed(2)}
Drawdown: $${point.point.drawdown.toFixed(2)} (${point.point.drawdownPercent.toFixed(1)}%)
Peak: $${point.point.peak.toFixed(2)}`}
                    </title>
                  </circle>
                ))}
              </>
            );
          })()}
          
          {/* Drawdown area (inverted) */}
          {(() => {
            const drawdownPoints = data.map((point, index) => {
              const x = (index / Math.max(data.length - 1, 1)) * 780 + 10;
              const y = 20 + (point.drawdown / drawdownRange) * 80; // Inverted for drawdown
              return { x, y, point };
            });

            return (
              <>
                {/* Drawdown area */}
                <path
                  d={`M ${drawdownPoints[0].x} 20 ${drawdownPoints.map(p => `L ${p.x} ${p.y}`).join(' ')} L ${drawdownPoints[drawdownPoints.length - 1].x} 20 Z`}
                  fill="url(#drawdownGradient)"
                />
                
                {/* Drawdown line */}
                <path
                  d={`M ${drawdownPoints.map(p => `${p.x} ${p.y}`).join(' L ')}`}
                  fill="none"
                  stroke="#ef4444"
                  strokeWidth="2"
                  filter="url(#drawdownGlow)"
                />
                
                {/* Drawdown points */}
                {drawdownPoints.map((point, index) => (
                  <circle
                    key={`drawdown-${index}`}
                    cx={point.x}
                    cy={point.y}
                    r="2"
                    fill="#ef4444"
                    stroke="#ffffff"
                    strokeWidth="1"
                    className="hover:r-4 transition-all duration-300 cursor-pointer"
                  >
                    <title>
                      {`Tanggal: ${new Date(point.point.date).toLocaleDateString('id-ID')}
Drawdown: $${point.point.drawdown.toFixed(2)} (${point.point.drawdownPercent.toFixed(1)}%)`}
                    </title>
                  </circle>
                ))}
              </>
            );
          })()}
        </svg>
      </div>

      {/* Chart Labels and Legend */}
      <div className="flex justify-between items-center mt-4">
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-cyan-400 rounded-full"></div>
            <span className="text-slate-400">Balance</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-red-400 rounded-full"></div>
            <span className="text-slate-400">Drawdown</span>
          </div>
        </div>
        
        <div className="text-slate-400 text-sm">
          {data.length > 0 && (
            <>
              <span>{new Date(data[0].date).toLocaleDateString('id-ID')}</span>
              <span className="mx-2">-</span>
              <span>{new Date(data[data.length - 1].date).toLocaleDateString('id-ID')}</span>
            </>
          )}
        </div>
      </div>

      {/* Risk Warning */}
      {maxDrawdownPercent > 20 && (
        <div className="mt-4 bg-red-500/10 border border-red-500/30 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-red-400" />
            <div>
              <p className="text-red-400 font-medium">Peringatan Risiko Tinggi</p>
              <p className="text-red-300 text-sm">Drawdown melebihi 20%. Pertimbangkan untuk mengurangi ukuran posisi.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DrawdownChart;