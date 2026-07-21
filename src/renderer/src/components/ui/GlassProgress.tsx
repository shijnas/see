import React from 'react';
import { motion } from 'motion/react';

export interface GlassProgressProps {
  progress: number; // 0 to 100
  label?: string;
  showValue?: boolean;
  color?: 'purple' | 'cyan' | 'green';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const GlassProgress: React.FC<GlassProgressProps> = ({
  progress,
  label,
  showValue = true,
  color = 'purple',
  size = 'md',
  className = ''
}) => {
  const normalizedProgress = Math.min(100, Math.max(0, progress));
  
  const colors = {
    purple: 'from-[var(--color-accent-purple)] to-[#9f85ff]',
    cyan: 'from-[var(--color-accent-cyan)] to-[#4de4ff]',
    green: 'from-[var(--color-success)] to-[#4dff9c]'
  };

  const sizes = {
    sm: 'h-1.5',
    md: 'h-2.5',
    lg: 'h-4'
  };

  return (
    <div className={`flex flex-col gap-1.5 w-full ${className}`}>
      {(label || showValue) && (
        <div className="flex justify-between items-center text-sm">
          {label && <span className="text-[rgba(255,255,255,0.7)] font-medium">{label}</span>}
          {showValue && <span className="text-white font-semibold">{Math.round(normalizedProgress)}%</span>}
        </div>
      )}
      
      <div className={`w-full bg-[rgba(255,255,255,0.06)] rounded-full overflow-hidden shadow-inner ${sizes[size]}`}>
        <motion.div 
          className={`h-full bg-gradient-to-r ${colors[color]} relative overflow-hidden`}
          initial={{ width: 0 }}
          animate={{ width: `${normalizedProgress}%` }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
        >
          {/* Shimmer effect */}
          <div className="absolute inset-0 shimmer-effect opacity-30" />
        </motion.div>
      </div>
    </div>
  );
};
