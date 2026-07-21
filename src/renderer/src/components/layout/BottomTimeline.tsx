import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAppStore } from '../../store/useAppStore';
import { useGenerationStore } from '../../store/useGenerationStore';
import { FiChevronUp, FiChevronDown, FiPlay, FiSkipBack, FiSkipForward, FiScissors, FiPlus } from 'react-icons/fi';
import { GlassButton } from '../ui';

export const BottomTimeline: React.FC = () => {
  const { bottomTimelineOpen, toggleBottomTimeline } = useAppStore();
  const store = useGenerationStore();

  return (
    <motion.div
      initial={false}
      animate={{ height: bottomTimelineOpen ? 180 : 32 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className="w-full bg-[rgba(10,10,10,0.92)] backdrop-blur-xl border-t border-[rgba(255,255,255,0.08)] relative z-20 shrink-0 flex flex-col overflow-hidden"
    >
      {/* Toggle Handle */}
      <button
        onClick={toggleBottomTimeline}
        className="h-8 w-full bg-[rgba(255,255,255,0.03)] hover:bg-[rgba(255,255,255,0.08)] flex items-center justify-between px-4 text-xs font-semibold text-white/60 hover:text-white transition-all border-b border-white/5 cursor-pointer shrink-0"
      >
        <div className="flex items-center gap-2">
          <span className="text-[var(--color-accent-cyan)] font-mono text-[11px] tracking-wider uppercase">Timeline Editor</span>
          <span className="text-white/30">|</span>
          <span className="font-mono text-[11px] text-white/50">00:00:00:00</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="text-[10px] text-white/40 uppercase tracking-widest">{bottomTimelineOpen ? 'Hide Timeline' : 'Show Timeline'}</span>
          {bottomTimelineOpen ? <FiChevronDown className="w-4 h-4" /> : <FiChevronUp className="w-4 h-4" />}
        </div>
      </button>

      <div className="w-full h-full flex flex-col opacity-100 overflow-hidden">
        {/* Controls Bar */}
        <div className="h-12 border-b border-[rgba(255,255,255,0.05)] flex items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <button className="p-2 text-white/70 hover:text-white hover:bg-white/10 rounded transition-colors"><FiSkipBack /></button>
            <button className="p-2 text-[var(--color-accent-cyan)] hover:text-white hover:bg-white/10 rounded transition-colors"><FiPlay className="w-5 h-5 fill-current" /></button>
            <button className="p-2 text-white/70 hover:text-white hover:bg-white/10 rounded transition-colors"><FiSkipForward /></button>
            <span className="ml-4 font-mono text-sm text-white/80">00:00:00:00</span>
          </div>
          <div className="flex items-center gap-2">
            <GlassButton size="sm" variant="ghost" leftIcon={<FiScissors />}>Split</GlassButton>
            <GlassButton size="sm" variant="ghost" leftIcon={<FiPlus />}>Add Track</GlassButton>
          </div>
        </div>

        {/* Timeline Area */}
        <div className="flex-1 relative overflow-x-auto overflow-y-hidden bg-[#050505]">
          {/* Ruler */}
          <div className="h-6 border-b border-white/5 w-[2000px] flex items-end">
             {Array.from({length: 20}).map((_, i) => (
                <div key={i} className="w-[100px] h-full border-l border-white/10 relative">
                  <span className="absolute top-0 text-[10px] text-white/40 pl-1">{i}s</span>
                </div>
             ))}
          </div>
          {/* Tracks */}
          <div className="py-2 flex flex-col gap-1 w-[2000px]">
            <div className="h-16 bg-white/5 rounded border border-white/10 flex items-center px-2">
              <div className="w-[300px] h-12 bg-gradient-to-r from-[var(--color-accent-purple)]/40 to-[var(--color-accent-cyan)]/40 rounded border border-white/20 ml-[100px] flex items-center px-2 cursor-pointer hover:border-white/40 transition-colors shadow-[0_0_10px_rgba(124,92,255,0.2)]">
                <span className="text-xs font-semibold text-white truncate shadow-black drop-shadow-md">
                  {store.activeOutputUrl ? 'Rendered_Clip_001.mp4' : 'Clip_001.mp4'}
                </span>
              </div>
            </div>
            <div className="h-16 bg-white/5 rounded border border-white/10 flex items-center px-2">
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
