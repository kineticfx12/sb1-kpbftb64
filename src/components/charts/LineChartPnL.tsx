import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { ChartDataPoint } from '../../utils/chartUtils';

interface LineChartPnLProps {
  data: ChartDataPoint[];
  title: string;
  isLoading?: boolean;
  showCumulative?: boolean;
}

const LineChartPnL: React.FC<LineChartPnLProps> = ({ 
  data, 
  title, 
  isLoading = false, 
  showCumulative = false 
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
            <TrendingUp className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400">Tidak ada data tersedia</p>
            <p className="text-slate-500 text-sm">Tambahkan entry trading untuk melihat grafik</p>
          </div>
        </div>
      </div>
    );
  }

  // Calculate statistics
  const totalPnL = data.reduce((sum, point) => sum + point.value, 0);
  const profitDays = data.filter(point => point.value > 0).length;
  const lossDays = data.filter(point => point.value < 0).length;
  const maxProfit = Math.max(...data.map(point => point.value));
  const maxLoss = Math.min(...data.map(point => point.value));

  // Prepare chart data
  const minValue = Math.min(...data.map(d => showCumulative ? (d.cumulative || 0) : d.value));
  const maxValue = Math.max(...data.map(d => showCumulative ? (d.cumulative || 0) : d.value));
  const range = Math.max(maxValue - minValue, 1);

  return (
    <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6 hover:border-cyan-400/30 transition-all duration-300">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-cyan-400" />
          {title}
        </h3>
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <span className="text-slate-400">Profit: {profitDays}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-red-500 rounded-full"></div>
            <span className="text-slate-400">Loss: {lossDays}</span>
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-slate-800/30 rounded-xl p-3">
          <p className="text-slate-400 text-xs">Total P&L</p>
          <p className={`text-lg font-bold ${totalPnL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            ${totalPnL.toFixed(2)}
          </p>
        </div>
        <div className="bg-slate-800/30 rounded-xl p-3">
          <p className="text-slate-400 text-xs">Max Profit</p>
          <p className="text-green-400 text-lg font-bold">${maxProfit.toFixed(2)}</p>
        </div>
        <div className="bg-slate-800/30 rounded-xl p-3">
          <p className="text-slate-400 text-xs">Max Loss</p>
          <p className="text-red-400 text-lg font-bold">${Math.abs(maxLoss).toFixed(2)}</p>
        </div>
        <div className="bg-slate-800/30 rounded-xl p-3">
          <p className="text-slate-400 text-xs">Total Hari</p>
          <p className="text-white text-lg font-bold">{data.length}</p>
        </div>
      </div>

      {/* Chart */}
      <div className="h-64 relative">
        <svg className="w-full h-full" viewBox="0 0 800 200">
          <defs>
            <linearGradient id="lineChartGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.4"/>
              <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.1"/>
            </linearGradient>
            <linearGradient id="negativeGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ef4444" stopOpacity="0.4"/>
              <stop offset="100%" stopColor="#ef4444" stopOpacity="0.1"/>
            </linearGradient>
            <filter id="chartGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
              <feMerge> 
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>
          
          {/* Grid lines */}
          {[0, 25, 50, 75, 100, 125, 150, 175].map(y => (
            <line key={y} x1="0" y1={y} x2="800" y2={y} stroke="#374151" strokeWidth="0.5" opacity="0.3" />
          ))}
          
          {/* Zero line */}
          <line 
            x1="0" 
            y1={180 - ((0 - minValue) / range) * 160} 
            x2="800" 
            y2={180 - ((0 - minValue) / range) * 160} 
            stroke="#64748b" 
            strokeWidth="1" 
            opacity="0.6" 
            strokeDasharray="5,5"
          />
          
          {/* Chart area and line */}
          {(() => {
            const points = data.map((point, index) => {
              const x = (index / Math.max(data.length - 1, 1)) * 780 + 10;
              const value = showCumulative ? (point.cumulative || 0) : point.value;
              const y = 180 - ((value - minValue) / range) * 160;
              return { x, y, value, originalPoint: point };
            });

            const zeroY = 180 - ((0 - minValue) / range) * 160;

            return (
              <>
                {/* Positive area */}
                <path
                  d={`M ${points[0].x} ${zeroY} ${points.map(p => `L ${p.x} ${p.y < zeroY ? p.y : zeroY}`).join(' ')} L ${points[points.length - 1].x} ${zeroY} Z`}
                  fill="url(#lineChartGradient)"
                />
                
                {/* Negative area */}
                <path
                  d={`M ${points[0].x} ${zeroY} ${points.map(p => `L ${p.x} ${p.y > zeroY ? p.y : zeroY}`).join(' ')} L ${points[points.length - 1].x} ${zeroY} Z`}
                  fill="url(#negativeGradient)"
                />
                
                {/* Main line */}
                <path
                  d={`M ${points.map(p => `${p.x} ${p.y}`).join(' L ')}`}
                  fill="none"
                  stroke="#06b6d4"
                  strokeWidth="3"
                  filter="url(#chartGlow)"
                />
                
                {/* Data points with tooltips */}
                {points.map((point, index) => (
                  <g key={index}>
                    <circle
                      cx={point.x}
                      cy={point.y}
                      r="4"
                      fill={point.value >= 0 ? "#10b981" : "#ef4444"}
                      stroke="#ffffff"
                      strokeWidth="2"
                      className="hover:r-6 transition-all duration-300 cursor-pointer"
                    >
                      <title>
                        {`Tanggal: ${new Date(point.originalPoint.date).toLocaleDateString('id-ID')}
P&L: $${point.value.toFixed(2)}
Trades: ${point.originalPoint.trades || 1}${showCumulative ? `
Kumulatif: $${(point.originalPoint.cumulative || 0).toFixed(2)}` : ''}`}
                      </title>
                    </circle>
                  </g>
                ))}
              </>
            );
          })()}
        </svg>
      </div>

      {/* Chart Labels */}
      <div className="flex justify-between text-slate-400 text-sm mt-4">
        <span>{data.length > 0 ? new Date(data[0].date).toLocaleDateString('id-ID') : ''}</span>
        <span>{data.length > 0 ? new Date(data[data.length - 1].date).toLocaleDateString('id-ID') : ''}</span>
      </div>
    </div>
  );
};

export default LineChartPnL;