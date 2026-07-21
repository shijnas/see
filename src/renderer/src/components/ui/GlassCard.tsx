import React from 'react';
import { motion, HTMLMotionProps } from 'motion/react';

export interface GlassCardProps extends HTMLMotionProps<'div'> {
  glowColor?: 'purple' | 'cyan' | 'none';
  hoverEffect?: boolean;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  glowColor = 'none',
  hoverEffect = false,
  className = '',
  ...props
}) => {
  const glowClasses = {
    purple: 'hover:shadow-[0_0_30px_rgba(124,92,255,0.15)] hover:border-[rgba(124,92,255,0.3)]',
    cyan: 'hover:shadow-[0_0_30px_rgba(0,217,255,0.15)] hover:border-[rgba(0,217,255,0.3)]',
    none: ''
  };

  return (
    <motion.div
      whileHover={hoverEffect ? { y: -4 } : {}}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className={`glass-card p-6 ${hoverEffect ? glowClasses[glowColor] : ''} ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  );
};
