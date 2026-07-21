import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { useAppStore } from '../../store/useAppStore';
import { useGenerationStore } from '../../store/useGenerationStore';
import { wsClient } from '../../services/websocket';
import { fetchApi } from '../../services/api';
import { FiChevronRight, FiChevronLeft, FiPlay, FiCpu, FiCheckCircle } from 'react-icons/fi';
import { GlassCard, GlassProgress } from '../ui';

export const RightPanel: React.FC = () => {
  const { rightPanelOpen, toggleRightPanel } = useAppStore();
  const store = useGenerationStore();

  useEffect(() => {
    // Connect WebSocket on mount
    wsClient.connect();

    const unsubProgress = wsClient.on('queue:task_progress', (data) => {
      store.setIsGenerating(true);
      store.setSteps(data.step, data.total);
    });

    const unsubCompleted = wsClient.on('queue:task_completed', (data) => {
      store.setIsGenerating(false);
      store.setProgress(100);
      if (data.task && data.task.output_path) {
        const path = data.task.output_path;
        const fullUrl = path.startsWith('http') ? path : `http://127.0.0.1:8420${path.startsWith('/') ? '' : '/'}${path}`;
        store.setOutput(fullUrl);
      }
    });

    const unsubStarted = wsClient.on('queue:task_started', () => {
      store.setIsGenerating(true);
    });

    return () => {
      unsubProgress();
      unsubCompleted();
      unsubStarted();
    };
  }, []);

  // REST Polling Fail-safe for Active Task
  useEffect(() => {
    if (!store.activeTaskId || !store.isGenerating) return;

    const interval = setInterval(async () => {
      try {
        const res = await fetchApi<any>(`/api/generate/${store.activeTaskId}`);
        if (res) {
          if (res.status === 'processing' || res.status === 'queued') {
            store.setIsGenerating(true);
            store.setSteps(res.current_step, res.total_steps || 30);
          } else if (res.status === 'completed') {
            store.setIsGenerating(false);
            store.setProgress(100);
            if (res.output_path) {
              const path = res.output_path;
              const fullUrl = path.startsWith('http') ? path : `http://127.0.0.1:8420${path.startsWith('/') ? '' : '/'}${path}`;
              store.setOutput(fullUrl);
            }
            clearInterval(interval);
          } else if (res.status === 'failed' || res.status === 'cancelled') {
            store.setIsGenerating(false);
            clearInterval(interval);
          }
        }
      } catch (err) {
        console.error('[RightPanel] REST Poll Error:', err);
      }
    }, 600);

    return () => clearInterval(interval);
  }, [store.activeTaskId, store.isGenerating]);

  return (
    <motion.div
      initial={false}
      animate={{ width: rightPanelOpen ? 320 : 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className="h-full bg-gradient-to-b from-[rgba(255,255,255,0.03)] to-[rgba(255,255,255,0.01)] backdrop-blur-xl border-l border-[rgba(255,255,255,0.08)] relative z-10 shrink-0"
    >
      <button
        onClick={toggleRightPanel}
        className="absolute -left-6 top-1/2 -translate-y-1/2 w-6 h-16 bg-[rgba(255,255,255,0.05)] backdrop-blur-md border border-[rgba(255,255,255,0.1)] border-r-0 rounded-l-xl flex items-center justify-center text-white/50 hover:text-white hover:bg-[rgba(255,255,255,0.1)] transition-all z-20 shadow-[-5px_0_15px_rgba(0,0,0,0.2)] cursor-pointer"
      >
        {rightPanelOpen ? <FiChevronRight /> : <FiChevronLeft />}
      </button>

      <div className="w-[320px] h-full flex flex-col p-5 gap-5 overflow-y-auto scrollbar-thin scrollbar-thumb-[rgba(255,255,255,0.1)]">
        {/* Preview Player Area */}
        <GlassCard className="p-0 overflow-hidden aspect-video relative flex items-center justify-center bg-black/60 border border-white/10 rounded-2xl group">
          {store.activeOutputUrl ? (
            <video
              src={store.activeOutputUrl}
              controls
              autoPlay
              loop
              className="w-full h-full object-cover rounded-2xl"
            />
          ) : store.isGenerating ? (
            <div className="flex flex-col items-center gap-3 p-4 text-center">
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                className="w-10 h-10 border-2 border-[var(--color-accent-purple)] border-t-transparent rounded-full"
              />
              <span className="text-xs font-semibold text-white/70 animate-pulse">Rendering AI Video...</span>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-white/30">
                <FiPlay className="w-5 h-5 ml-0.5" />
              </div>
              <span className="text-white/30 text-xs font-medium">No video loaded</span>
            </div>
          )}
        </GlassCard>

        {/* Progress & GPU */}
        <div className="flex flex-col gap-4">
          <GlassCard className="p-5 flex flex-col gap-3">
            <div className="flex justify-between items-center text-sm">
              <span className="text-white/80 font-semibold flex items-center gap-2">
                {store.isGenerating ? 'Rendering Task' : 'Studio Idle'}
                {!store.isGenerating && store.activeOutputUrl && <FiCheckCircle className="text-[var(--color-success)]" />}
              </span>
              <span className="text-[var(--color-accent-cyan)] font-bold text-xs bg-[var(--color-accent-cyan)]/10 px-2.5 py-0.5 rounded-full border border-[var(--color-accent-cyan)]/20">
                Step {store.currentStep}/{store.totalSteps}
              </span>
            </div>
            <GlassProgress progress={store.progress} color="cyan" showValue={false} size="sm" />
          </GlassCard>

          <GlassCard className="p-5 flex flex-col gap-3">
            <div className="flex items-center gap-2 text-sm text-white/80 font-semibold mb-1">
              <FiCpu className="text-[var(--color-accent-purple)]" /> GPU Hardware Stats
            </div>
            <GlassProgress progress={store.isGenerating ? 78 : 22} label="VRAM Usage (GTX 1050)" color="purple" size="sm" />
            <div className="flex justify-between text-xs text-white/50 pt-1 border-t border-white/5">
              <span>Status: <strong className="text-white/80">{store.isGenerating ? 'Active' : 'Standby'}</strong></span>
              <span>Util: <strong className="text-white/80">{store.isGenerating ? '92%' : '4%'}</strong></span>
            </div>
          </GlassCard>
        </div>

        {/* Queue */}
        <div className="flex-1 flex flex-col gap-3">
          <h3 className="text-xs font-bold text-white/40 px-1 uppercase tracking-widest">Active Output Clip</h3>
          {store.activeOutputUrl ? (
            <GlassCard className="p-4 flex items-center gap-3 bg-[rgba(255,255,255,0.04)] border-[var(--color-accent-purple)]/30">
              <div className="w-12 h-12 rounded-xl bg-black/60 border border-white/10 flex items-center justify-center text-[var(--color-accent-cyan)] font-bold text-xs shrink-0">
                <FiPlay />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold text-white/90 truncate">{store.prompt || 'Generated Clip'}</div>
                <div className="text-xs text-[var(--color-success)] mt-0.5 font-medium">Completed</div>
              </div>
            </GlassCard>
          ) : (
            <div className="p-4 border border-dashed border-white/10 rounded-2xl text-center text-xs text-white/40">
              Click Generate Video to create your first clip.
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};
