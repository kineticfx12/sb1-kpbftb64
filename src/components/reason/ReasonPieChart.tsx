import React from 'react';
import { PieChart, Brain } from 'lucide-react';
import { ReasonData } from '../../utils/reasonUtils';

interface ReasonPieChartProps {
  data: ReasonData[];
  title: string;
  onReasonClick: (reason: ReasonData) => void;
  isLoading?: boolean;
}

const ReasonPieChart: React.FC<ReasonPieChartProps> = ({
  data,
  title,
  onReasonClick,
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
            <PieChart className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400">Tidak ada data reason</p>
            <p className="text-slate-500 text-sm">Tambahkan reason pada entry trading</p>
          </div>
        </div>
      </div>
    );
  }

  // Generate colors for pie chart
  const colors = [
    '#06b6d4', '#3b82f6', '#8b5cf6', '#10b981', '#f59e0b',
    '#ef4444', '#ec4899', '#14b8a6', '#f97316', '#84cc16'
  ];

  // Calculate angles for pie segments
  let currentAngle = 0;
  const segments = data.map((reason, index) => {
    const angle = (reason.percentage / 100) * 360;
    const startAngle = currentAngle;
    const endAngle = currentAngle + angle;
    currentAngle += angle;

    return {
      ...reason,
      startAngle,
      endAngle,
      color: colors[index % colors.length]
    };
  });

  // SVG path calculation for pie segments
  const createPiePath = (startAngle: number, endAngle: number, radius: number) => {
    const start = polarToCartesian(100, 100, radius, endAngle);
    const end = polarToCartesian(100, 100, radius, startAngle);
    const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
    
    return [
      "M", 100, 100,
      "L", start.x, start.y, 
      "A", radius, radius, 0, largeArcFlag, 0, end.x, end.y,
      "Z"
    ].join(" ");
  };

  function polarToCartesian(centerX: number, centerY: number, radius: number, angleInDegrees: number) {
    const angleInRadians = (angleInDegrees - 90) * Math.PI / 180.0;
    return {
      x: centerX + (radius * Math.cos(angleInRadians)),
      y: centerY + (radius * Math.sin(angleInRadians))
    };
  }

  return (
    <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6 hover:border-cyan-400/30 transition-all duration-300 animate-slide-up">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <Brain className="w-5 h-5 text-cyan-400" />
          {title}
        </h3>
        <div className="text-right">
          <p className="text-2xl font-bold text-cyan-400">{data.length}</p>
          <p className="text-slate-400 text-sm">Unique Reasons</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie Chart */}
        <div className="flex items-center justify-center">
          <div className="relative">
            <svg width="200" height="200" className="animate-fade-in">
              <defs>
                <filter id="pieGlow" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
                  <feMerge> 
                    <feMergeNode in="coloredBlur"/>
                    <feMergeNode in="SourceGraphic"/>
                  </feMerge>
                </filter>
              </defs>
              
              {segments.map((segment, index) => (
                <path
                  key={index}
                  d={createPiePath(segment.startAngle, segment.endAngle, 80)}
                  fill={segment.color}
                  filter="url(#pieGlow)"
                  className="hover:opacity-80 transition-all duration-300 cursor-pointer hover:scale-105"
                  onClick={() => onReasonClick(segment)}
                  style={{ transformOrigin: '100px 100px' }}
                >
                  <title>
                    {`${segment.reason}
Trades: ${segment.count} (${segment.percentage.toFixed(1)}%)
Avg P&L: $${segment.avgPnL.toFixed(2)}
Win Rate: ${segment.winRate.toFixed(1)}%`}
                  </title>
                </path>
              ))}
            </svg>
            
            {/* Center text */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="text-2xl font-bold text-white">{data.reduce((sum, r) => sum + r.count, 0)}</div>
              <div className="text-slate-400 text-sm">Total Trades</div>
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="space-y-2 max-h-64 overflow-y-auto sidebar-scroll">
          {segments.slice(0, 8).map((segment, index) => (
            <div
              key={index}
              onClick={() => onReasonClick(segment)}
              className="group flex items-center gap-3 p-3 bg-slate-800/30 hover:bg-slate-700/50 rounded-xl cursor-pointer transition-all duration-300 hover:scale-105"
            >
              <div 
                className="w-4 h-4 rounded-full flex-shrink-0 group-hover:scale-110 transition-transform duration-300"
                style={{ backgroundColor: segment.color }}
              />
              <div className="flex-1 min-w-0">
                <p className="text-white font-medium text-sm truncate group-hover:text-cyan-100 transition-colors duration-300">
                  {segment.reason.length > 30 ? `${segment.reason.substring(0, 30)}...` : segment.reason}
                </p>
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-slate-400">{segment.count} trades</span>
                  <span className="text-slate-500">•</span>
                  <span className={`font-medium ${segment.avgPnL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    ${segment.avgPnL >= 0 ? '+' : ''}${segment.avgPnL.toFixed(0)}
                  </span>
                  <span className="text-slate-500">•</span>
                  <span className="text-blue-400">
                    {segment.trades.filter(t => t.link).length} charts
                  </span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-white font-bold text-sm">{segment.percentage.toFixed(1)}%</div>
                <div className={`text-xs ${segment.winRate >= 60 ? 'text-green-400' : segment.winRate >= 40 ? 'text-yellow-400' : 'text-red-400'}`}>
                  {segment.winRate.toFixed(0)}% WR
                </div>
              </div>
            </div>
          ))}
          
          {data.length > 8 && (
            <div className="text-center pt-2">
              <span className="text-slate-500 text-xs">
                +{data.length - 8} more reasons
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReasonPieChart;