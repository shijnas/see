import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { FiDownload, FiPlay, FiFolder, FiTrash2 } from 'react-icons/fi';
import { GlassCard, GlassButton, GlassModal } from '../components/ui';
import { settingsService } from '../services/settings';
import { useGenerationStore } from '../store/useGenerationStore';

interface GenerationRecord {
  id: string;
  prompt: string;
  model_id: string;
  output_path: string;
  thumbnail_path: string;
  created_at: string;
}

export const Outputs: React.FC = () => {
  const store = useGenerationStore();
  const [generations, setGenerations] = useState<GenerationRecord[]>([]);
  const [playingVideoUrl, setPlayingVideoUrl] = useState<string | null>(null);

  useEffect(() => {
    settingsService.getHistory().then((res) => {
      if (res && res.generations) {
        setGenerations(res.generations);
      }
    }).catch(_ => {});
  }, []);

  const handleOpenFolder = () => {
    (window as any).api?.file?.selectDirectory?.().then((path: string) => {
      if (path) (window as any).api?.shell?.openPath?.(path);
    }).catch(() => {});
  };

  const handlePlayClip = (output_path: string) => {
    const fullUrl = output_path.startsWith('http') ? output_path : `http://127.0.0.1:8420${output_path.startsWith('/') ? '' : '/'}${output_path}`;
    setPlayingVideoUrl(fullUrl);
    store.setOutput(fullUrl);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-10 max-w-7xl mx-auto flex flex-col gap-8"
    >
      <div className="flex justify-between items-center border-b border-white/5 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold flex items-center gap-3 text-white tracking-tight">
            <FiDownload className="text-[var(--color-success)] w-8 h-8" />
            Local Video Outputs Gallery
          </h1>
          <p className="text-white/50 text-base mt-1">Browse, play, and export all generated 4K MP4 video clips saved on your local storage.</p>
        </div>
        <GlassButton variant="secondary" size="lg" leftIcon={<FiFolder />} onClick={handleOpenFolder}>
          Open Outputs Folder
        </GlassButton>
      </div>

      {generations.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {generations.map((item) => (
            <GlassCard 
              key={item.id} 
              hoverEffect 
              glowColor="cyan"
              onClick={() => handlePlayClip(item.output_path)}
              className="p-0 overflow-hidden cursor-pointer group flex flex-col justify-between"
            >
              <div className="aspect-video relative bg-black/60 flex items-center justify-center">
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-[var(--color-accent-purple)] flex items-center justify-center shadow-[0_0_20px_rgba(124,92,255,0.6)] text-white">
                    <FiPlay className="w-5 h-5 ml-0.5" />
                  </div>
                </div>
                <span className="text-xs font-semibold text-white/40">MP4 Video Clip</span>
              </div>
              <div className="p-4 flex flex-col gap-2">
                <p className="text-xs font-medium text-white/80 line-clamp-2">{item.prompt}</p>
                <div className="flex justify-between items-center text-[10px] text-white/40 pt-2 border-t border-white/5">
                  <span className="uppercase font-bold text-[var(--color-accent-cyan)]">{item.model_id}</span>
                  <span>{item.created_at}</span>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      ) : (
        <div className="p-16 border-2 border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center text-center gap-4">
          <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center text-white/30">
            <FiDownload className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white/80">No Outputs Yet</h3>
            <p className="text-sm text-white/40 mt-1">Generate your first video clip from the Text to Video or Image to Video studio.</p>
          </div>
        </div>
      )}

      {/* Video Playback Modal */}
      <GlassModal 
        isOpen={!!playingVideoUrl} 
        onClose={() => setPlayingVideoUrl(null)} 
        title="Rendered Video Preview"
      >
        {playingVideoUrl && (
          <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black">
            <video src={playingVideoUrl} controls autoPlay loop className="w-full h-full object-contain" />
          </div>
        )}
      </GlassModal>
    </motion.div>
  );
};
