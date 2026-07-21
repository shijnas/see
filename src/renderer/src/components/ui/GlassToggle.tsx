import React from 'react';
import { motion } from 'motion/react';

export interface GlassToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
}

export const GlassToggle: React.FC<GlassToggleProps> = ({
  checked,
  onChange,
  label,
  disabled = false
}) => {
  return (
    <label className={`flex items-center gap-3 ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}>
      <div className="relative">
        <input
          type="checkbox"
          className="sr-only"
          checked={checked}
          onChange={(e) => !disabled && onChange(e.target.checked)}
          disabled={disabled}
        />
        <div className={`
          block w-12 h-7 rounded-full border transition-colors duration-300
          ${checked 
            ? 'bg-[rgba(124,92,255,0.3)] border-[rgba(124,92,255,0.5)] shadow-[0_0_10px_rgba(124,92,255,0.2)]' 
            : 'bg-[rgba(255,255,255,0.1)] border-[rgba(255,255,255,0.2)]'}
        `} />
        <motion.div
          animate={{ x: checked ? 20 : 0 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          className={`
            absolute left-1 top-1 w-5 h-5 rounded-full bg-white shadow-sm
            ${checked ? 'shadow-[0_0_8px_rgba(124,92,255,0.8)]' : ''}
          `}
        />
      </div>
      {label && <span className="text-sm text-[rgba(255,255,255,0.8)] font-medium">{label}</span>}
    </label>
  );
};
