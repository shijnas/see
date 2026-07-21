import React from 'react';
import { motion } from 'motion/react';

export interface GlassInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  icon?: React.ReactNode;
  error?: string;
}

export const GlassInput = React.forwardRef<HTMLInputElement, GlassInputProps>(
  ({ label, icon, error, className = '', ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1 w-full">
        {label && (
          <label className="text-sm font-medium text-[rgba(255,255,255,0.7)] ml-1">
            {label}
          </label>
        )}
        <div className="relative group">
          {icon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[rgba(255,255,255,0.4)] group-focus-within:text-[var(--color-accent-cyan)] transition-colors">
              {icon}
            </div>
          )}
          <input
            ref={ref}
            className={`
              glass-input w-full px-4 py-2.5 bg-[rgba(255,255,255,0.03)] 
              border-[rgba(255,255,255,0.1)] rounded-xl
              focus:bg-[rgba(255,255,255,0.06)] focus:border-[var(--color-accent-cyan)]
              focus:shadow-[0_0_15px_rgba(0,217,255,0.2)]
              text-white placeholder-[rgba(255,255,255,0.3)]
              transition-all duration-300
              ${icon ? 'pl-10' : ''}
              ${error ? 'border-[var(--color-danger)] focus:border-[var(--color-danger)] focus:shadow-[0_0_15px_rgba(255,82,82,0.2)]' : ''}
              ${className}
            `}
            {...props}
          />
        </div>
        {error && (
          <motion.span 
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-xs text-[var(--color-danger)] ml-1"
          >
            {error}
          </motion.span>
        )}
      </div>
    );
  }
);
GlassInput.displayName = 'GlassInput';
