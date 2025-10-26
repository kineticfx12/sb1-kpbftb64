import React from 'react';
import { Heart, Brain } from 'lucide-react';
import { EmotionData, reasonUtils } from '../../utils/reasonUtils';

interface EmotionPieChartProps {
  data: EmotionData[];
  title: string;
  onEmotionClick: (emotion: EmotionData) => void;
  isLoading?: boolean;
}

const EmotionPieChart: React.FC<EmotionPieChartProps> = ({
  data,
  title,
  onEmotionClick,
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
            <Heart className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400">Tidak ada data emosi</p>
            <p className="text-slate-500 text-sm">Tambahkan deskripsi emosi pada reason trading</p>
          </div>
        </div>
      </div>
    );
  }

  // Calculate angles for donut segments
  let currentAngle = 0;
  const segments = data.map((emotion, index) => {
    const angle = (emotion.percentage / 100) * 360;
    const startAngle = currentAngle;
    const endAngle = currentAngle + angle;
    currentAngle += angle;

    const emotionColors = reasonUtils.getEmotionColor(emotion.emotion);

    return {
      ...emotion,
      startAngle,
      endAngle,
      colors: emotionColors
    };
  });

  // SVG path calculation for donut segments
  const createDonutPath = (startAngle: number, endAngle: number, outerRadius: number, innerRadius: number) => {
    const start = polarToCartesian(100, 100, outerRadius, endAngle);
    const end = polarToCartesian(100, 100, outerRadius, startAngle);
    const innerStart = polarToCartesian(100, 100, innerRadius, endAngle);
    const innerEnd = polarToCartesian(100, 100, innerRadius, startAngle);
    
    const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
    
    return [
      "M", start.x, start.y, 
      "A", outerRadius, outerRadius, 0, largeArcFlag, 0, end.x, end.y,
      "L", innerEnd.x, innerEnd.y,
      "A", innerRadius, innerRadius, 0, largeArcFlag, 1, innerStart.x, innerStart.y,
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
    <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6 hover:border-purple-400/30 transition-all duration-300 animate-slide-up">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <Heart className="w-5 h-5 text-cyan-400" />
          {title}
        </h3>
        <div className="text-right">
          <p className="text-2xl font-bold text-purple-400">{data.length}</p>
          <p className="text-slate-400 text-sm">Emotions</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Donut Chart */}
        <div className="flex items-center justify-center">
          <div className="relative">
            <svg width="180" height="180" className="animate-fade-in">
              <defs>
                <filter id="emotionGlow" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                  <feMerge> 
                    <feMergeNode in="coloredBlur"/>
                    <feMergeNode in="SourceGraphic"/>
                  </feMerge>
                </filter>
              </defs>
              
              {segments.map((segment, index) => {
                // Get color from emotion mapping
                const color = segment.emotion === 'confident' ? '#10b981' :
                             segment.emotion === 'fearful' ? '#ef4444' :
                             segment.emotion === 'greedy' ? '#f97316' :
                             segment.emotion === 'patient' ? '#3b82f6' :
                             segment.emotion === 'excited' ? '#eab308' :
                             segment.emotion === 'frustrated' ? '#a855f7' :
                             segment.emotion === 'disciplined' ? '#06b6d4' :
                             segment.emotion === 'impulsive' ? '#ec4899' :
                             '#64748b'; // neutral/default

                return (
                  <path
                    key={index}
                    d={createDonutPath(segment.startAngle, segment.endAngle, 70, 45)}
                    fill={color}
                    filter="url(#emotionGlow)"
                    className="hover:opacity-80 transition-all duration-300 cursor-pointer hover:scale-105"
                    onClick={() => onEmotionClick(segment)}
                    style={{ transformOrigin: '100px 100px' }}
                  >
                    <title>
                      {`${segment.emotion.charAt(0).toUpperCase() + segment.emotion.slice(1)}
Occurrences: ${segment.count} (${segment.percentage.toFixed(1)}%)
Avg P&L: $${segment.avgPnL.toFixed(2)}`}
                    </title>
                  </path>
                );
              })}
            </svg>
            
            {/* Center text */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <Brain className="w-6 h-6 text-cyan-400 mb-1" />
              <div className="text-slate-400 text-xs text-center">Emotional<br/>Analysis</div>
            </div>
          </div>
        </div>

        {/* Emotion List */}
        <div className="space-y-2 max-h-64 overflow-y-auto sidebar-scroll">
          {segments.map((segment, index) => {
            const emotionColors = reasonUtils.getEmotionColor(segment.emotion);
            
            return (
              <div
                key={index}
                onClick={() => onEmotionClick(segment)}
                className={`group flex items-center gap-3 p-3 ${emotionColors.bg} border ${emotionColors.border} hover:border-opacity-60 rounded-xl cursor-pointer transition-all duration-300 hover:scale-105`}
              >
                <div className="flex items-center gap-3 flex-1">
                  <div className="text-lg">
                    {segment.emotion === 'confident' ? '😎' :
                     segment.emotion === 'fearful' ? '😰' :
                     segment.emotion === 'greedy' ? '🤑' :
                     segment.emotion === 'patient' ? '😌' :
                     segment.emotion === 'excited' ? '🤩' :
                     segment.emotion === 'frustrated' ? '😤' :
                     segment.emotion === 'disciplined' ? '🧘' :
                     segment.emotion === 'impulsive' ? '🤯' :
                     '😐'}
                  </div>
                  <div>
                    <p className={`font-medium text-sm ${emotionColors.text} group-hover:text-opacity-90 transition-colors duration-300`}>
                      {segment.emotion.charAt(0).toUpperCase() + segment.emotion.slice(1)}
                    </p>
                    <p className="text-slate-400 text-xs">{segment.count} occurrences</p>
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="text-white font-bold text-sm">{segment.percentage.toFixed(1)}%</div>
                  <div className={`text-xs font-medium ${segment.avgPnL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    ${segment.avgPnL >= 0 ? '+' : ''}${segment.avgPnL.toFixed(0)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default EmotionPieChart;