import React from 'react';
import { motion, HTMLMotionProps } from 'motion/react';
import { FiLoader } from 'react-icons/fi';

export interface GlassButtonProps extends HTMLMotionProps<'button'> {
  children?: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const GlassButton: React.FC<GlassButtonProps> = ({
  children,
  variant = 'secondary',
  size = 'md',
  isLoading,
  leftIcon,
  rightIcon,
  className = '',
  disabled,
  ...props
}) => {
  const baseClasses = 'glass-button relative overflow-hidden font-medium outline-none transition-all duration-300';
  
  const variants = {
    primary: 'bg-[rgba(124,92,255,0.15)] border-[rgba(124,92,255,0.3)] hover:bg-[rgba(124,92,255,0.25)] hover:border-[rgba(124,92,255,0.5)] hover:shadow-[0_0_15px_rgba(124,92,255,0.3)] text-white',
    secondary: 'bg-[rgba(255,255,255,0.06)] border-[rgba(255,255,255,0.12)] hover:bg-[rgba(255,255,255,0.1)] hover:border-[rgba(255,255,255,0.25)] text-white',
    ghost: 'bg-transparent border-transparent hover:bg-[rgba(255,255,255,0.06)] text-[rgba(255,255,255,0.8)] hover:text-white',
    danger: 'bg-[rgba(255,82,82,0.15)] border-[rgba(255,82,82,0.3)] hover:bg-[rgba(255,82,82,0.25)] hover:border-[rgba(255,82,82,0.5)] text-[#FF5252] hover:text-white'
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg'
  };

  const isDisabled = disabled || isLoading;

  return (
    <motion.button
      whileHover={isDisabled ? {} : { scale: 1.02 }}
      whileTap={isDisabled ? {} : { scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      className={`${baseClasses} ${variants[variant]} ${sizes[size]} ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
      disabled={isDisabled}
      {...props}
    >
      {isLoading && (
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
          className="absolute inset-0 flex items-center justify-center bg-inherit rounded-inherit"
          style={{ backdropFilter: 'blur(4px)' }}
        >
          <FiLoader className="w-5 h-5" />
        </motion.div>
      )}
      <span className={`flex items-center gap-2 ${isLoading ? 'opacity-0' : 'opacity-100'}`}>
        {leftIcon}
        {children}
        {rightIcon}
      </span>
    </motion.button>
  );
};
