import React, { useEffect, useRef, useState } from 'react';
import { supabase } from '../../lib/supabase';

interface EquityChartProps {
  data?: number[];
}

const EquityChart: React.FC<EquityChartProps> = ({ data: propData }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [equityData, setEquityData] = useState<number[]>([]);

  useEffect(() => {
    const fetchEquityData = async () => {
      try {
        // Get user_id from members table
        const { data: memberData } = await supabase
          .from('members')
          .select('id')
          .eq('is_logged_in', true)
          .single();

        if (!memberData) return;

        // Fetch all positions ordered by time
        const { data: positions, error } = await supabase
          .from('mt5_positions')
          .select('open_time, profit')
          .eq('user_id', memberData.id)
          .order('open_time', { ascending: true });

        if (error) {
          console.error('Error fetching equity data:', error);
          return;
        }

        if (!positions || positions.length === 0) {
          setEquityData([10000]); // Default starting balance
          return;
        }

        // Calculate cumulative equity
        let runningBalance = 10000; // Starting balance
        const equity = [runningBalance];

        positions.forEach((pos) => {
          runningBalance += pos.profit || 0;
          equity.push(runningBalance);
        });

        setEquityData(equity);
      } catch (err) {
        console.error('Error in fetchEquityData:', err);
      }
    };

    fetchEquityData();
  }, []);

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

    // Use prop data if provided, otherwise use fetched data
    const data = propData || equityData;

    if (data.length === 0) {
      // Show empty state
      ctx.fillStyle = '#6B7280';
      ctx.font = '14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('No data available', rect.width / 2, rect.height / 2);
      return;
    }

    const padding = 40;
    const width = rect.width - padding * 2;
    const height = rect.height - padding * 2;

    const maxValue = Math.max(...data);
    const minValue = Math.min(...data);
    const range = maxValue - minValue;

    ctx.clearRect(0, 0, rect.width, rect.height);

    const gradient = ctx.createLinearGradient(0, padding, 0, rect.height - padding);
    gradient.addColorStop(0, 'rgba(79, 157, 222, 0.3)');
    gradient.addColorStop(1, 'rgba(79, 157, 222, 0.05)');

    ctx.beginPath();
    data.forEach((value, index) => {
      const x = padding + (index / (data.length - 1)) * width;
      const y = padding + ((maxValue - value) / range) * height;

      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });

    ctx.lineTo(padding + width, rect.height - padding);
    ctx.lineTo(padding, rect.height - padding);
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();

    ctx.beginPath();
    data.forEach((value, index) => {
      const x = padding + (index / (data.length - 1)) * width;
      const y = padding + ((maxValue - value) / range) * height;

      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });
    ctx.strokeStyle = '#4F9DDE';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();

    data.forEach((value, index) => {
      const x = padding + (index / (data.length - 1)) * width;
      const y = padding + ((maxValue - value) / range) * height;

      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#4F9DDE';
      ctx.fill();
      ctx.strokeStyle = 'white';
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    ctx.fillStyle = '#6B7280';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`$${maxValue.toLocaleString()}`, padding - 10, padding + 5);
    ctx.fillText(`$${minValue.toLocaleString()}`, padding - 10, rect.height - padding + 5);

    ctx.textAlign = 'center';
    ctx.fillText('Start', padding, rect.height - padding + 20);
    ctx.fillText('Current', padding + width, rect.height - padding + 20);
  }, [equityData, propData]);

  return (
    <div className="w-full h-full flex items-center justify-center">
      <canvas
        ref={canvasRef}
        style={{ width: '100%', height: '200px' }}
      />
    </div>
  );
};

export default EquityChart;
