import React, { useEffect, useRef } from 'react';

interface WinLossChartProps {
  winRate: number;
}

const WinLossChart: React.FC<WinLossChartProps> = ({ winRate }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;

    ctx.scale(dpr, dpr);
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;

    ctx.clearRect(0, 0, rect.width, rect.height);

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const radius = Math.min(centerX, centerY) - 40;

    const winPercentage = winRate / 100;
    const lossPercentage = 1 - winPercentage;

    const winAngle = winPercentage * 2 * Math.PI;
    const lossAngle = lossPercentage * 2 * Math.PI;

    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.arc(centerX, centerY, radius, -Math.PI / 2, -Math.PI / 2 + winAngle);
    ctx.closePath();
    ctx.fillStyle = '#8FD694';
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.arc(centerX, centerY, radius, -Math.PI / 2 + winAngle, -Math.PI / 2 + winAngle + lossAngle);
    ctx.closePath();
    ctx.fillStyle = '#E78A8A';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(centerX, centerY, radius - 30, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.fill();

    ctx.fillStyle = '#2D2D2D';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${winRate.toFixed(1)}%`, centerX, centerY - 10);

    ctx.font = '12px sans-serif';
    ctx.fillStyle = '#6B7280';
    ctx.fillText('Win Rate', centerX, centerY + 15);

    const legendY = rect.height - 30;
    const legendSpacing = 100;

    ctx.beginPath();
    ctx.arc(centerX - legendSpacing / 2 - 20, legendY, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#8FD694';
    ctx.fill();

    ctx.fillStyle = '#2D2D2D';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`Wins (${winRate.toFixed(1)}%)`, centerX - legendSpacing / 2, legendY + 5);

    ctx.beginPath();
    ctx.arc(centerX + legendSpacing / 2 - 20, legendY, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#E78A8A';
    ctx.fill();

    ctx.fillStyle = '#2D2D2D';
    ctx.fillText(`Losses (${(100 - winRate).toFixed(1)}%)`, centerX + legendSpacing / 2, legendY + 5);
  }, [winRate]);

  return (
    <div className="w-full h-full flex items-center justify-center">
      <canvas
        ref={canvasRef}
        style={{ width: '100%', height: '200px' }}
      />
    </div>
  );
};

export default WinLossChart;
