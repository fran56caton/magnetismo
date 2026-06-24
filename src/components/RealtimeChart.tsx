import React, { useEffect, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import type { SimulationMode } from '../types';

interface RealtimeChartProps {
  mode: SimulationMode;
  intensity: number;
}

export function RealtimeChart({ mode, intensity }: RealtimeChartProps) {
  const [data, setData] = useState<any[]>([]);

  useEffect(() => {
    // Generate initial wave
    const initialData = Array.from({ length: 40 }).map((_, i) => ({
      time: i,
      value: 0,
    }));
    setData(initialData);

    let tick = 0;
    const interval = setInterval(() => {
      tick += 1;
      setData(prev => {
        const newData = [...prev.slice(1)];
        
        let val = 0;
        // Generate simulated dynamic data based on the mode and intensity
        const baseNoise = (Math.random() - 0.5) * 0.5;
        
        if (mode === 'generador') {
           // Alternating current sine wave
           val = Math.sin(tick * 0.2) * (intensity * 2) + baseNoise;
        } else if (mode === 'altavoz') {
           // Complex audio-like waveform
           val = (Math.sin(tick * 0.5) + Math.cos(tick * 0.8)) * intensity + baseNoise * 2;
        } else if (mode === 'mri') {
           // Sharp magnetic pulses
           val = (tick % 10 === 0) ? intensity * 5 : baseNoise;
        } else {
           // Steady magnetic flux level with slight noise
           val = intensity * 1.5 + baseNoise;
        }

        newData.push({ time: tick, value: val });
        return newData;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [mode, intensity]);

  // Determine colors based on category
  const isLorentz = ['motor', 'altavoz', 'generador', 'transformador', 'cargador'].includes(mode);
  const strokeColor = isLorentz ? "#22c55e" : "#3b82f6"; // green-500 or blue-500
  const fillColor = isLorentz ? "rgba(34, 197, 94, 0.2)" : "rgba(59, 130, 246, 0.2)";

  return (
    <div className="w-full h-32 mt-4 bg-black/40 rounded-xl overflow-hidden border border-white/5 p-2">
       <div className="text-[10px] text-slate-500 font-mono mb-2 flex justify-between">
          <span>{isLorentz ? 'FLUJO ELÉCTRICO / CARGA' : 'DENSIDAD DE CAMPO MAGNÉTICO (B)'}</span>
          <span className="text-white">LIVE REC ◉</span>
       </div>
       <ResponsiveContainer width="100%" height="80%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={strokeColor} stopOpacity={0.5}/>
              <stop offset="95%" stopColor={strokeColor} stopOpacity={0}/>
            </linearGradient>
          </defs>
          <Area 
            type="monotone" 
            dataKey="value" 
            stroke={strokeColor} 
            strokeWidth={2}
            fillOpacity={1} 
            fill="url(#colorGradient)" 
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
