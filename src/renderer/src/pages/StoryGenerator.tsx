import React, { useState } from 'react';
import { motion } from 'motion/react';
import { FiFeather, FiPlus, FiPlay, FiZap, FiFilm } from 'react-icons/fi';
import { GlassCard, GlassTextarea, GlassButton, GlassChip } from '../components/ui';
import { generationService } from '../services/generation';
import { useGenerationStore } from '../store/useGenerationStore';

interface Scene {
  id: number;
  title: string;
  prompt: string;
  duration: number;
  status: 'draft' | 'generating' | 'completed';
  outputUrl?: string;
}

export const StoryGenerator: React.FC = () => {
  const store = useGenerationStore();
  const [script, setScript] = useState(
    "In Neo-Tokyo 2099, Detective Elena investigates a mysterious glowing artifact in an abandoned high-tech vault. As she touches the core, energy radiates through the rain-slicked city streets."
  );
  
  const [scenes, setScenes] = useState<Scene[]>([
    {
      id: 1,
      title: "Scene 1 — The Rain-Slicked Alley",
      prompt: "Cinematic establishing shot of Neo-Tokyo streets in heavy rain, glowing neon signs, wet asphalt reflections, 8k resolution",
      duration: 5,
      status: "completed",
      outputUrl: "http://127.0.0.1:8420/outputs/demo_scene1.mp4",
    },
    {
      id: 2,
      title: "Scene 2 — The High-Tech Vault Entry",
      prompt: "Detective Elena in black leather coat entering a dark metallic futuristic vault, glowing blue terminal screens",
      duration: 5,
      status: "draft",
    },
    {
      id: 3,
      title: "Scene 3 — Energy Core Activation",
      prompt: "Close up of Elena's hand touching a glowing crystalline artifact, radiant purple and cyan energy pulse, high motion realism",
      duration: 6,
      status: "draft",
    },
  ]);

  const [isParsing, setIsParsing] = useState(false);

  const handleBreakdown = () => {
    if (!script.trim()) return;
    setIsParsing(true);
    setTimeout(() => {
      const sentences = script.split('.').filter(s => s.trim().length > 5);
      const generatedScenes: Scene[] = sentences.map((s, idx) => ({
        id: idx + 1,
        title: `Scene ${idx + 1} — Story Beat`,
        prompt: `${s.trim()}, cinematic lighting, hyperrealistic 8k resolution`,
        duration: 5,
        status: 'draft',
      }));
      setScenes(generatedScenes);
      setIsParsing(false);
    }, 600);
  };

  const handleGenerateScene = async (sceneId: number) => {
    const targetScene = scenes.find(s => s.id === sceneId);
    if (!targetScene) return;

    setScenes(scenes.map(s => s.id === sceneId ? { ...s, status: 'generating' } : s));
    store.setIsGenerating(true);
    store.setPrompt(targetScene.prompt);

    try {
      const res = await generationService.submitGeneration({
        prompt: targetScene.prompt,
        model_id: store.selectedModel,
        cfg_scale: store.cfg,
      });
      if (res && res.task_id) {
        store.setActiveTask(res.task_id);
      }
    } catch (_) {
      store.setIsGenerating(false);
    }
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
            <FiFeather className="text-[var(--color-accent-purple)] w-8 h-8" />
            AI Story Director & Scene Breakdown
          </h1>
          <p className="text-white/50 text-base mt-1">Transform script text into a multi-scene film production workflow.</p>
        </div>
        <div className="flex gap-3">
          <GlassButton 
            variant="secondary" 
            size="lg"
            isLoading={isParsing} 
            onClick={handleBreakdown}
            leftIcon={<FiZap className="text-[var(--color-accent-cyan)]" />}
          >
            Auto Breakdown Script
          </GlassButton>
        </div>
      </div>

      {/* Script Area */}
      <GlassCard className="p-8 flex flex-col gap-4">
        <GlassTextarea 
          label="Full Story Script / Plot Summary"
          placeholder="Write your story script here..."
          value={script}
          onChange={(e) => setScript(e.target.value)}
          rows={4}
        />
      </GlassCard>

      {/* Scenes Runway */}
      <div className="flex flex-col gap-4">
        <h2 className="text-xl font-bold text-white/90">Production Scenes Runway ({scenes.length} Scenes)</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {scenes.map((scene) => (
            <GlassCard key={scene.id} hoverEffect glowColor="cyan" className="p-6 flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-3">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-base text-white/90">{scene.title}</span>
                  <GlassChip 
                    label={scene.status === 'completed' ? 'Ready' : scene.status === 'generating' ? 'Rendering' : 'Draft'} 
                    color={scene.status === 'completed' ? 'cyan' : 'purple'}
                  />
                </div>
                <p className="text-xs text-white/60 leading-relaxed italic border-l-2 border-[var(--color-accent-purple)] pl-3 bg-white/5 py-2 rounded-r-lg">
                  "{scene.prompt}"
                </p>
              </div>

              <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                <span className="text-xs text-white/40">{scene.duration} Seconds</span>
                <GlassButton 
                  size="sm" 
                  variant={scene.status === 'completed' ? 'secondary' : 'primary'}
                  isLoading={scene.status === 'generating'}
                  onClick={() => handleGenerateScene(scene.id)}
                  leftIcon={scene.status === 'completed' ? <FiPlay /> : <FiFilm />}
                >
                  {scene.status === 'completed' ? 'Play Clip' : 'Render Scene'}
                </GlassButton>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    </motion.div>
  );
};
