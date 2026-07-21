import React from 'react';
import { motion } from 'motion/react';
import { FiX } from 'react-icons/fi';

export interface GlassChipProps {
  label: string;
  onRemove?: () => void;
  onClick?: () => void;
  isActive?: boolean;
  color?: 'default' | 'purple' | 'cyan';
}

export const GlassChip: React.FC<GlassChipProps> = ({
  label,
  onRemove,
  onClick,
  isActive = false,
  color = 'default'
}) => {
  const colors = {
    default: isActive 
      ? 'bg-[rgba(255,255,255,0.2)] border-[rgba(255,255,255,0.3)] text-white' 
      : 'bg-[rgba(255,255,255,0.05)] border-[rgba(255,255,255,0.1)] text-[rgba(255,255,255,0.7)] hover:bg-[rgba(255,255,255,0.1)]',
    purple: isActive
      ? 'bg-[rgba(124,92,255,0.2)] border-[rgba(124,92,255,0.4)] text-[#c5b3ff] shadow-[0_0_10px_rgba(124,92,255,0.2)]'
      : 'bg-[rgba(124,92,255,0.05)] border-[rgba(124,92,255,0.1)] text-[rgba(124,92,255,0.7)] hover:bg-[rgba(124,92,255,0.1)]',
    cyan: isActive
      ? 'bg-[rgba(0,217,255,0.2)] border-[rgba(0,217,255,0.4)] text-[#b3f5ff] shadow-[0_0_10px_rgba(0,217,255,0.2)]'
      : 'bg-[rgba(0,217,255,0.05)] border-[rgba(0,217,255,0.1)] text-[rgba(0,217,255,0.7)] hover:bg-[rgba(0,217,255,0.1)]'
  };

  return (
    <motion.div
      whileHover={onClick || onRemove ? { scale: 1.05 } : {}}
      whileTap={onClick ? { scale: 0.95 } : {}}
      onClick={onClick}
      className={`
        inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm backdrop-blur-md
        border transition-colors duration-200
        ${onClick ? 'cursor-pointer' : ''}
        ${colors[color]}
      `}
    >
      <span>{label}</span>
      {onRemove && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="p-0.5 rounded-full hover:bg-[rgba(255,255,255,0.2)] transition-colors ml-1"
        >
          <FiX className="w-3 h-3" />
        </button>
      )}
    </motion.div>
  );
};
