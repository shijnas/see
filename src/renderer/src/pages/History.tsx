import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { FiClock, FiRefreshCw, FiCheckCircle } from 'react-icons/fi';
import { GlassCard, GlassButton } from '../components/ui';
import { settingsService } from '../services/settings';
import { useGenerationStore } from '../store/useGenerationStore';
import { useAppStore } from '../store/useAppStore';

interface HistoryItem {
  id: string;
  prompt: string;
  model_id: string;
  status: string;
  created_at: string;
}

export const History: React.FC = () => {
  const [history, setHistory] = useState<HistoryItem[]>([
    { id: '1', prompt: 'A majestic orange cat eating pizza in an Italian restaurant under warm ambient lighting, 8k', model_id: 'cogvideox-2b', status: 'completed', created_at: 'Just now' },
    { id: '2', prompt: 'Detective Elena Vance exploring Neo Tokyo rain streets, cyberpunk lighting, 4k', model_id: 'seedance-v1-pro', status: 'completed', created_at: '1 hour ago' },
  ]);

  const store = useGenerationStore();
  const { setActivePage } = useAppStore();

  useEffect(() => {
    settingsService.getHistory().then((res) => {
      if (res && res.generations && res.generations.length > 0) {
        setHistory(res.generations);
      }
    }).catch(_ => {});
  }, []);

  const handleRerun = (prompt: string) => {
    store.setPrompt(prompt);
    setActivePage('text-to-video');
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-10 max-w-5xl mx-auto flex flex-col gap-8"
    >
      <div className="flex justify-between items-center border-b border-white/5 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold flex items-center gap-3 text-white tracking-tight">
            <FiClock className="text-white/80 w-8 h-8" />
            Generation Task Log & History
          </h1>
          <p className="text-white/50 text-base mt-1">Audit log of all video synthesis tasks, prompts, models, and timestamps.</p>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {history.map((item) => (
          <GlassCard key={item.id} hoverEffect glowColor="purple" className="p-5 flex items-center gap-5">
            <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center text-[var(--color-accent-purple)] shrink-0">
              <FiCheckCircle className="w-6 h-6 text-[var(--color-success)]" />
            </div>
            
            <div className="flex-1 min-w-0">
              <p className="text-base font-semibold text-white/90 truncate">{item.prompt}</p>
              <div className="flex items-center gap-3 mt-1 text-xs text-white/40">
                <span className="font-bold uppercase text-[var(--color-accent-cyan)]">{item.model_id}</span>
                <span>•</span>
                <span>{item.created_at}</span>
              </div>
            </div>

            <GlassButton size="sm" variant="ghost" leftIcon={<FiRefreshCw />} onClick={() => handleRerun(item.prompt)}>
              Re-Run Prompt
            </GlassButton>
          </GlassCard>
        ))}
      </div>
    </motion.div>
  );
};
