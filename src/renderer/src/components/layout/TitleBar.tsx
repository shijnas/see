import React from 'react';
import { FiMinus, FiMaximize2, FiMinimize2, FiX } from 'react-icons/fi';
import { motion } from 'motion/react';

export const TitleBar: React.FC = () => {
  const [isMaximized, setIsMaximized] = React.useState(false);

  const handleMinimize = () => (window as any).api?.window?.minimize?.();
  const handleMaximize = () => {
    setIsMaximized(!isMaximized);
    (window as any).api?.window?.maximize?.();
  };
  const handleClose = () => (window as any).api?.window?.close?.();

  return (
    <div className="h-[40px] w-full flex items-center justify-between px-4 relative top-0 z-[var(--z-overlay)] bg-[rgba(8,8,8,0.8)] backdrop-blur-md border-b border-[rgba(255,255,255,0.05)] shrink-0" style={{ WebkitAppRegion: 'drag' } as any}>
      <div className="flex items-center gap-3">
        <div className="w-5 h-5 rounded bg-gradient-to-br from-[var(--color-accent-purple)] to-[var(--color-accent-cyan)] shadow-[0_0_10px_rgba(124,92,255,0.5)]"></div>
        <span className="text-[rgba(255,255,255,0.9)] text-xs font-bold tracking-widest">SEEDANCE</span>
      </div>

      <div className="flex items-center h-full" style={{ WebkitAppRegion: 'no-drag' } as any}>
        <button 
          onClick={handleMinimize}
          className="h-full px-4 flex items-center justify-center text-[rgba(255,255,255,0.5)] hover:text-white hover:bg-[rgba(255,255,255,0.1)] transition-colors"
        >
          <FiMinus className="w-4 h-4" />
        </button>
        <button 
          onClick={handleMaximize}
          className="h-full px-4 flex items-center justify-center text-[rgba(255,255,255,0.5)] hover:text-white hover:bg-[rgba(255,255,255,0.1)] transition-colors"
        >
          {isMaximized ? <FiMinimize2 className="w-4 h-4" /> : <FiMaximize2 className="w-4 h-4" />}
        </button>
        <button 
          onClick={handleClose}
          className="h-full px-4 flex items-center justify-center text-[rgba(255,255,255,0.5)] hover:text-white hover:bg-[#E81123] transition-colors"
        >
          <FiX className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
