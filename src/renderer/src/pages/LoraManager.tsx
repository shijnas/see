import React, { useState } from 'react';
import { motion } from 'motion/react';
import { FiLayers, FiDownloadCloud, FiPlus } from 'react-icons/fi';
import { GlassCard, GlassButton, GlassToggle, GlassSlider, GlassModal, GlassInput } from '../components/ui';

interface LoraItem {
  id: string;
  name: string;
  triggerWord: string;
  description: string;
  weight: number;
  enabled: boolean;
}

export const LoraManager: React.FC = () => {
  const [loras, setLoras] = useState<LoraItem[]>([
    { id: '1', name: 'Cinematic Anamorphic Flare', triggerWord: 'anamorphic flare', description: 'Creates JJ Abrams-style anamorphic blue lens flares and cinematic glare', weight: 0.75, enabled: true },
    { id: '2', name: 'Hyper-Real Skin Texture v2', triggerWord: 'micro texture skin', description: 'Enhances pore-level skin detail and sub-surface scattering for human faces', weight: 0.8, enabled: true },
    { id: '3', name: 'Cyberpunk Neon Glow', triggerWord: 'neon city lights', description: 'Amplifies wet asphalt reflections and vibrant neon glow', weight: 0.6, enabled: false },
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newTrigger, setNewTrigger] = useState('');

  const toggleLora = (id: string) => {
    setLoras(loras.map(l => l.id === id ? { ...l, enabled: !l.enabled } : l));
  };

  const updateWeight = (id: string, weight: number) => {
    setLoras(loras.map(l => l.id === id ? { ...l, weight } : l));
  };

  const handleAddLora = () => {
    if (!newTitle.trim()) return;
    const newLora: LoraItem = {
      id: Date.now().toString(),
      name: newTitle,
      triggerWord: newTrigger || newTitle.toLowerCase(),
      description: 'Custom fine-tuned weights adapter',
      weight: 0.7,
      enabled: true,
    };
    setLoras([newLora, ...loras]);
    setNewTitle('');
    setNewTrigger('');
    setIsModalOpen(false);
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
            <FiLayers className="text-[var(--color-warning)] w-8 h-8" />
            LoRA & Fine-Tuned Model Weights Manager
          </h1>
          <p className="text-white/50 text-base mt-1">Inject custom character styles, lighting effects, and domain weights into video generation pipelines.</p>
        </div>
        <GlassButton variant="primary" size="lg" leftIcon={<FiPlus />} onClick={() => setIsModalOpen(true)}>
          Add Custom LoRA
        </GlassButton>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {loras.map((item) => (
          <GlassCard key={item.id} hoverEffect glowColor="purple" className="p-6 flex flex-col justify-between gap-5">
            <div className="flex flex-col gap-3">
              <div className="flex justify-between items-start">
                <div className="w-12 h-12 rounded-2xl bg-[var(--color-warning)]/15 border border-[var(--color-warning)]/30 flex items-center justify-center text-[var(--color-warning)] font-bold text-xl">
                  {item.name.charAt(0)}
                </div>
                <GlassToggle checked={item.enabled} onChange={() => toggleLora(item.id)} />
              </div>
              <div>
                <h3 className="font-bold text-xl text-white/90 mb-1">{item.name}</h3>
                <span className="text-[11px] font-mono text-[var(--color-accent-cyan)] bg-[var(--color-accent-cyan)]/10 px-2 py-0.5 rounded border border-[var(--color-accent-cyan)]/20">
                  Trigger: "{item.triggerWord}"
                </span>
                <p className="text-xs text-white/50 leading-relaxed mt-2">{item.description}</p>
              </div>
            </div>

            <div className="pt-4 border-t border-white/5 flex flex-col gap-2">
              <GlassSlider 
                label="LoRA Weight"
                min={0} max={1} step={0.05}
                value={item.weight}
                onChange={(val) => updateWeight(item.id, val)}
                formatValue={(v) => v.toFixed(2)}
              />
            </div>
          </GlassCard>
        ))}
      </div>

      {/* Add Modal */}
      <GlassModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Register Custom LoRA Adapter">
        <div className="flex flex-col gap-5 p-2">
          <GlassInput label="LoRA Name" placeholder="e.g. Vintage 1970s Film Grain" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} />
          <GlassInput label="Trigger Word / Tag" placeholder="e.g. vintage 70s look" value={newTrigger} onChange={(e) => setNewTrigger(e.target.value)} />
          <div className="flex justify-end gap-3 mt-4">
            <GlassButton variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</GlassButton>
            <GlassButton variant="primary" onClick={handleAddLora}>Register LoRA</GlassButton>
          </div>
        </div>
      </GlassModal>
    </motion.div>
  );
};
