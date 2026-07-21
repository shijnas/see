import React from 'react';
import { motion } from 'motion/react';
import { FiFilm, FiBookOpen, FiDownload, FiFolder } from 'react-icons/fi';
import { GlassCard } from '../components/ui';

import { useAppStore, PageId } from '../store/useAppStore';

export const Dashboard: React.FC = () => {
  const { setActivePage } = useAppStore();

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 300, damping: 24 } }
  };

  const actions: { icon: any; label: string; desc: string; color: string; target: PageId }[] = [
    { icon: FiFilm, label: 'New Video', desc: 'Generate from text or image', color: 'text-[var(--color-accent-purple)]', target: 'text-to-video' },
    { icon: FiBookOpen, label: 'New Story', desc: 'AI assisted storytelling', color: 'text-[var(--color-accent-cyan)]', target: 'story-generator' },
    { icon: FiDownload, label: 'Browse Models', desc: 'Download new checkpoints', color: 'text-[var(--color-success)]', target: 'lora-manager' },
    { icon: FiFolder, label: 'Recent Project', desc: 'Continue where you left off', color: 'text-[var(--color-warning)]', target: 'projects' },
  ];

  return (
    <motion.div 
      className="p-6 pt-2 md:p-8 md:pt-4 max-w-7xl mx-auto flex flex-col gap-6"
      variants={container}
      initial="hidden"
      animate="show"
    >
      {/* Title Greeting */}
      <motion.div variants={item} className="flex flex-col gap-1">
        <h1 className="text-3xl md:text-4xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-white via-white/90 to-white/40 tracking-tight">
          {getGreeting()}, Creator.
        </h1>
        <p className="text-base text-white/50 font-light">What masterpiece will you produce today?</p>
      </motion.div>

      {/* Action Cards */}
      <motion.div variants={item} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {actions.map((action, i) => (
          <GlassCard 
            key={i} 
            hoverEffect 
            glowColor={i % 2 === 0 ? 'purple' : 'cyan'} 
            onClick={() => setActivePage(action.target)}
            className="cursor-pointer group p-5 flex items-center gap-4"
          >
            <div className={`w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-300 ${action.color}`}>
              <action.icon className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-base text-white/90 truncate">{action.label}</h3>
              <p className="text-xs text-white/50 truncate mt-0.5">{action.desc}</p>
            </div>
          </GlassCard>
        ))}
      </motion.div>

      {/* Projects & Stats Grid */}
      <motion.div variants={item} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <GlassCard className="col-span-1 lg:col-span-2 p-6 flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-lg text-white/90">Recent Projects</h3>
            <span className="text-xs text-[var(--color-accent-cyan)] font-semibold cursor-pointer hover:underline">View All</span>
          </div>
          <div className="flex flex-col gap-2.5">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-16 bg-white/5 rounded-xl border border-white/5 flex items-center px-4 hover:bg-white/10 cursor-pointer transition-all duration-300 gap-3">
                <div className="w-10 h-10 bg-black/50 rounded-lg flex items-center justify-center text-[var(--color-accent-purple)] shrink-0">
                  <FiFilm className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-white/90 text-sm truncate">Cinematic Shot {i}</div>
                  <div className="text-[11px] text-white/40 mt-0.5">4K • 60 FPS • Updated 2 hrs ago</div>
                </div>
                <div className="px-2.5 py-0.5 text-[11px] font-medium rounded-full bg-white/5 border border-white/10 text-white/60 shrink-0">
                  Ready
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
        
        <GlassCard className="col-span-1 p-6 flex flex-col gap-5">
          <h3 className="font-bold text-lg text-white/90">Studio Hardware</h3>
          <div className="flex flex-col gap-3">
            <div className="flex justify-between items-center p-3.5 rounded-xl bg-white/5 border border-white/5">
              <span className="text-white/60 text-sm font-medium">Total Rendered</span>
              <span className="text-xl font-black text-[var(--color-accent-purple)]">124</span>
            </div>
            <div className="flex justify-between items-center p-3.5 rounded-xl bg-white/5 border border-white/5">
              <span className="text-white/60 text-sm font-medium">Active Projects</span>
              <span className="text-xl font-black text-[var(--color-accent-cyan)]">12</span>
            </div>
            <div className="flex justify-between items-center p-3.5 rounded-xl bg-white/5 border border-white/5">
              <span className="text-white/60 text-sm font-medium">VRAM Usage</span>
              <span className="text-xl font-black text-[var(--color-success)]">3.2 GB</span>
            </div>
          </div>
        </GlassCard>
      </motion.div>
    </motion.div>
  );
};
