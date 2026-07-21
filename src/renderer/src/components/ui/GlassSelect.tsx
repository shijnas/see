import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FiChevronDown, FiCheck } from 'react-icons/fi';

export interface GlassSelectOption {
  value: string;
  label: string;
}

export interface GlassSelectProps {
  options: GlassSelectOption[];
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
  className?: string;
}

export const GlassSelect: React.FC<GlassSelectProps> = ({
  options,
  value,
  onChange,
  label,
  placeholder = 'Select...',
  className = ''
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find(opt => opt.value === value);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className={`flex flex-col gap-1 w-full relative ${className}`} ref={containerRef}>
      {label && (
        <label className="text-sm font-medium text-[rgba(255,255,255,0.7)] ml-1">
          {label}
        </label>
      )}
      
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`
          flex items-center justify-between w-full px-4 py-2.5 
          bg-[rgba(255,255,255,0.03)] border-[rgba(255,255,255,0.1)] rounded-xl
          hover:bg-[rgba(255,255,255,0.06)] hover:border-[rgba(255,255,255,0.2)]
          text-white text-left transition-all duration-300
          ${isOpen ? 'border-[var(--color-accent-purple)] shadow-[0_0_15px_rgba(124,92,255,0.2)] bg-[rgba(255,255,255,0.05)]' : ''}
        `}
      >
        <span className={!selectedOption ? 'text-[rgba(255,255,255,0.4)]' : ''}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          className="text-[rgba(255,255,255,0.5)]"
        >
          <FiChevronDown />
        </motion.div>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className="absolute z-50 top-full left-0 right-0 mt-2 p-1 glass-card max-h-60 overflow-y-auto scrollbar-thin scrollbar-thumb-[rgba(255,255,255,0.1)]"
          >
            {options.map((option) => (
              <button
                key={option.value}
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
                className={`
                  w-full text-left px-3 py-2 rounded-lg flex items-center justify-between
                  transition-colors duration-200
                  ${value === option.value 
                    ? 'bg-[rgba(124,92,255,0.2)] text-white' 
                    : 'text-[rgba(255,255,255,0.7)] hover:bg-[rgba(255,255,255,0.08)] hover:text-white'}
                `}
              >
                {option.label}
                {value === option.value && <FiCheck className="text-[var(--color-accent-cyan)]" />}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
