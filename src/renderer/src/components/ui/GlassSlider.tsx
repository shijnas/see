import React from 'react';
import { motion } from 'motion/react';

export interface GlassSliderProps {
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  label?: string;
  formatValue?: (val: number) => string;
  className?: string;
}

export const GlassSlider: React.FC<GlassSliderProps> = ({
  value,
  min,
  max,
  step = 1,
  onChange,
  label,
  formatValue = (val) => val.toString(),
  className = ''
}) => {
  const percentage = ((value - min) / (max - min)) * 100;

  return (
    <div className={`flex flex-col gap-2 w-full ${className}`}>
      {label && (
        <div className="flex justify-between items-center text-sm">
          <span className="text-[rgba(255,255,255,0.7)] font-medium">{label}</span>
          <span className="text-white font-semibold bg-[rgba(255,255,255,0.1)] px-2 py-0.5 rounded-md text-xs">
            {formatValue(value)}
          </span>
        </div>
      )}
      <div className="relative h-6 flex items-center group">
        {/* Background Track */}
        <div className="absolute w-full h-1.5 bg-[rgba(255,255,255,0.1)] rounded-full overflow-hidden">
          {/* Active Track */}
          <div 
            className="h-full bg-gradient-to-r from-[var(--color-accent-purple)] to-[var(--color-accent-cyan)] transition-all duration-150 ease-out"
            style={{ width: `${percentage}%` }}
          />
        </div>
        
        {/* Invisible Input for Accessibility & Interaction */}
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="absolute w-full opacity-0 cursor-pointer h-full z-10"
        />
        
        {/* Thumb */}
        <motion.div 
          className="absolute h-4 w-4 bg-white rounded-full shadow-[0_0_10px_rgba(0,217,255,0.5)] pointer-events-none group-hover:scale-125 transition-transform"
          style={{ left: `calc(${percentage}% - 8px)` }}
          layoutId="sliderThumb"
        />
      </div>
    </div>
  );
};
