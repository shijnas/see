import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FiZap, FiSettings, FiChevronDown, FiChevronUp } from 'react-icons/fi';
import { GlassCard, GlassTextarea, GlassButton, GlassSlider, GlassSelect, GlassChip } from '../components/ui';
import { useGenerationStore } from '../store/useGenerationStore';
import { generationService } from '../services/generation';

export const TextToVideo: React.FC = () => {
  const store = useGenerationStore();
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [isEnhancing, setIsEnhancing] = useState(false);

  const handleEnhance = async () => {
    if (!store.prompt) return;
    setIsEnhancing(true);
    try {
      const res = await generationService.enhancePrompt(store.prompt, store.stylePreset, store.cameraMotion);
      if (res && res.enhanced) {
        store.setPrompt(res.enhanced);
        if (res.negative_prompt) store.setNegativePrompt(res.negative_prompt);
      }
    } catch (err) {
      console.error('Enhance failed:', err);
    } finally {
      setIsEnhancing(false);
    }
  };

  const handleGenerate = async () => {
    if (!store.prompt) return;
    store.setIsGenerating(true);
    store.setProgress(0);
    store.setSteps(0, 30);
    try {
      const res = await generationService.submitGeneration({
        prompt: store.prompt,
        negative_prompt: store.negativePrompt,
        model_id: store.selectedModel,
        cfg_scale: store.cfg,
        motion_strength: store.motionStrength,
        enhance_prompt: false,
      });
      if (res && res.task_id) {
        store.setActiveTask(res.task_id);
      }
    } catch (err) {
      console.error('Submit generation failed:', err);
      store.setIsGenerating(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-6 pt-2 md:p-8 md:pt-4 max-w-6xl mx-auto flex flex-col gap-6"
    >
      {/* Header Title */}
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
          <FiZap className="text-[var(--color-accent-purple)] w-7 h-7" />
          Text to Video Studio
        </h1>
        <p className="text-white/50 text-sm">Transform descriptive text prompts into breathtaking high-definition video clips.</p>
      </div>

      {/* Main Prompt */}
      <GlassCard className="flex flex-col gap-6 p-8 relative overflow-visible z-20">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-bold text-white/90 flex items-center gap-2">
            Prompt Specification
          </h2>
          <GlassButton 
            size="sm" 
            variant="ghost" 
            isLoading={isEnhancing}
            onClick={handleEnhance}
            leftIcon={<FiZap className="text-[var(--color-accent-cyan)]" />}
          >
            Auto Enhance Prompt
          </GlassButton>
        </div>
        
        <GlassTextarea 
          placeholder="A highly detailed cinematic scene of a majestic orange cat in an Italian restaurant eating fresh pizza under warm ambient lighting, 8K resolution..."
          value={store.prompt}
          onChange={(e) => store.setPrompt(e.target.value)}
          rows={4}
        />
        
        <div className="flex flex-col gap-3">
          <span className="text-xs font-semibold text-white/40 uppercase tracking-wider">Cinematic Style Presets</span>
          <div className="flex flex-wrap gap-3">
            {['Cinematic', '3D Render', 'Anime', 'Photorealistic', 'Cyberpunk', 'Fantasy'].map(style => (
              <GlassChip 
                key={style} 
                label={style} 
                isActive={store.stylePreset === style.toLowerCase()}
                onClick={() => store.setStylePreset(style.toLowerCase())}
                color="purple"
              />
            ))}
          </div>
        </div>
      </GlassCard>

      {/* Settings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 z-10">
        <GlassCard className="flex flex-col gap-6 p-8">
          <h3 className="font-bold text-lg text-white/90">Generation Parameters</h3>
          <GlassSelect 
            label="AI Video Model Engine"
            value={store.selectedModel}
            onChange={store.setSelectedModel}
            options={[
              { value: 'seedance-v1-pro', label: 'Seedance V1 Pro (Native Flagship Engine)' },
              { value: 'kling-1.5', label: 'Kling AI 1.5 (Physical Realism & Dynamic Motion)' },
              { value: 'veo-2', label: 'Google Veo 2 (DeepMind 4K Engine)' },
              { value: 'cogvideox-2b', label: 'CogVideoX 2B (Fast & Light)' },
              { value: 'wan21-1.3b', label: 'Wan 2.1 1.3B (Alibaba DiT)' },
              { value: 'ltx-video', label: 'LTX Video (Real-time)' },
              { value: 'hunyuan-video', label: 'HunyuanVideo (Tencent Flagship)' },
            ]}
          />
          <GlassSelect 
            label="Target Resolution"
            value={store.resolution}
            onChange={store.setResolution}
            options={[
              { value: '1920x1080', label: '1920x1080 (16:9 Landscape)' },
              { value: '1080x1920', label: '1080x1920 (9:16 Portrait)' },
              { value: '1080x1080', label: '1080x1080 (1:1 Square)' },
            ]}
          />
          <GlassSlider 
            label="Duration"
            min={1} max={10} step={1}
            value={store.duration}
            onChange={store.setDuration}
            formatValue={v => `${v} Seconds`}
          />
        </GlassCard>

        <GlassCard className="flex flex-col gap-6 p-8">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-lg text-white/90">Fine-Tuning Controls</h3>
            <button onClick={() => setShowAdvanced(!showAdvanced)} className="text-white/50 hover:text-white transition-colors flex items-center gap-1 text-sm font-medium">
              {showAdvanced ? 'Collapse' : 'Expand'}
              {showAdvanced ? <FiChevronUp /> : <FiChevronDown />}
            </button>
          </div>
          
          <GlassSlider 
            label="CFG Scale"
            min={1} max={20} step={0.5}
            value={store.cfg}
            onChange={store.setCfg}
          />
          
          <GlassSlider 
            label="Motion Strength"
            min={0} max={1} step={0.1}
            value={store.motionStrength}
            onChange={store.setMotionStrength}
          />

          <AnimatePresence>
            {showAdvanced && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="flex flex-col gap-4 overflow-hidden pt-2 border-t border-white/5"
              >
                <GlassTextarea 
                  label="Negative Prompt"
                  placeholder="blurry, low quality, distortion, extra limbs, watermark..."
                  value={store.negativePrompt}
                  onChange={(e) => store.setNegativePrompt(e.target.value)}
                  rows={2}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </GlassCard>
      </div>

      <div className="flex justify-end mt-4 z-0 pb-8">
        <GlassButton 
          variant="primary" 
          size="lg" 
          isLoading={store.isGenerating}
          onClick={handleGenerate}
          className="w-56 h-14 text-lg font-bold shadow-[0_0_30px_rgba(124,92,255,0.4)]"
        >
          {store.isGenerating ? 'Generating...' : 'Generate Video'}
        </GlassButton>
      </div>
    </motion.div>
  );
};
