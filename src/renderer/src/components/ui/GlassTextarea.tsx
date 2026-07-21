import React, { useEffect, useRef } from 'react';
import { motion } from 'motion/react';

export interface GlassTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  autoResize?: boolean;
}

export const GlassTextarea = React.forwardRef<HTMLTextAreaElement, GlassTextareaProps>(
  ({ label, error, autoResize = false, className = '', value, onChange, maxLength, ...props }, ref) => {
    const internalRef = useRef<HTMLTextAreaElement | null>(null);
    
    // Combine refs
    const setRefs = (element: HTMLTextAreaElement | null) => {
      internalRef.current = element;
      if (typeof ref === 'function') {
        ref(element);
      } else if (ref) {
        (ref as React.MutableRefObject<HTMLTextAreaElement | null>).current = element;
      }
    };

    useEffect(() => {
      if (autoResize && internalRef.current) {
        internalRef.current.style.height = 'auto';
        internalRef.current.style.height = `${internalRef.current.scrollHeight}px`;
      }
    }, [value, autoResize]);

    const charCount = typeof value === 'string' ? value.length : 0;

    return (
      <div className="flex flex-col gap-1 w-full relative">
        {label && (
          <label className="text-sm font-medium text-[rgba(255,255,255,0.7)] ml-1 flex justify-between">
            {label}
            {maxLength && (
              <span className="text-[rgba(255,255,255,0.4)] text-xs font-normal">
                {charCount}/{maxLength}
              </span>
            )}
          </label>
        )}
        <textarea
          ref={setRefs}
          value={value}
          onChange={onChange}
          maxLength={maxLength}
          className={`
            glass-input w-full px-4 py-3 bg-[rgba(255,255,255,0.03)] 
            border-[rgba(255,255,255,0.1)] rounded-xl
            focus:bg-[rgba(255,255,255,0.06)] focus:border-[var(--color-accent-purple)]
            focus:shadow-[0_0_20px_rgba(124,92,255,0.2)]
            text-white placeholder-[rgba(255,255,255,0.3)]
            transition-all duration-300 resize-none
            scrollbar-thin scrollbar-thumb-[rgba(255,255,255,0.1)] hover:scrollbar-thumb-[rgba(255,255,255,0.2)]
            ${error ? 'border-[var(--color-danger)] focus:border-[var(--color-danger)] focus:shadow-[0_0_15px_rgba(255,82,82,0.2)]' : ''}
            ${className}
          `}
          {...props}
        />
        {error && (
          <motion.span 
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-xs text-[var(--color-danger)] ml-1 absolute -bottom-5"
          >
            {error}
          </motion.span>
        )}
      </div>
    );
  }
);
GlassTextarea.displayName = 'GlassTextarea';
