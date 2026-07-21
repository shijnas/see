import { create } from 'zustand';

interface GenerationState {
  prompt: string;
  negativePrompt: string;
  seed: number;
  cfg: number;
  resolution: string;
  fps: number;
  duration: number;
  motionStrength: number;
  selectedModel: string;
  cameraMotion: string;
  stylePreset: string;
  isGenerating: boolean;
  progress: number;
  currentStep: number;
  totalSteps: number;
  activeTaskId: string | null;
  activeOutputUrl: string | null;
  activeThumbUrl: string | null;
  
  setPrompt: (val: string) => void;
  setNegativePrompt: (val: string) => void;
  setSeed: (val: number) => void;
  setCfg: (val: number) => void;
  setResolution: (val: string) => void;
  setFps: (val: number) => void;
  setDuration: (val: number) => void;
  setMotionStrength: (val: number) => void;
  setSelectedModel: (val: string) => void;
  setCameraMotion: (val: string) => void;
  setStylePreset: (val: string) => void;
  setIsGenerating: (val: boolean) => void;
  setProgress: (val: number) => void;
  setSteps: (step: number, total: number) => void;
  setActiveTask: (taskId: string | null) => void;
  setOutput: (outputUrl: string | null, thumbUrl?: string | null) => void;
}

export const useGenerationStore = create<GenerationState>((set) => ({
  prompt: 'A majestic cinematic shot of an orange cat sitting inside a cozy Italian restaurant eating freshly baked pizza under warm ambient lighting, 8k resolution',
  negativePrompt: 'blurry, low quality, distorted, deformed, text, watermark',
  seed: -1,
  cfg: 7.0,
  resolution: '1920x1080',
  fps: 24,
  duration: 5,
  motionStrength: 0.5,
  selectedModel: 'cogvideox-2b',
  cameraMotion: 'static',
  stylePreset: 'cinematic',
  isGenerating: false,
  progress: 0,
  currentStep: 0,
  totalSteps: 30,
  activeTaskId: null,
  activeOutputUrl: null,
  activeThumbUrl: null,
  
  setPrompt: (val) => set({ prompt: val }),
  setNegativePrompt: (val) => set({ negativePrompt: val }),
  setSeed: (val) => set({ seed: val }),
  setCfg: (val) => set({ cfg: val }),
  setResolution: (val) => set({ resolution: val }),
  setFps: (val) => set({ fps: val }),
  setDuration: (val) => set({ duration: val }),
  setMotionStrength: (val) => set({ motionStrength: val }),
  setSelectedModel: (val) => set({ selectedModel: val }),
  setCameraMotion: (val) => set({ cameraMotion: val }),
  setStylePreset: (val) => set({ stylePreset: val }),
  setIsGenerating: (val) => set({ isGenerating: val }),
  setProgress: (val) => set({ progress: val }),
  setSteps: (step, total) => set({ currentStep: step, totalSteps: total, progress: (step / (total || 1)) * 100 }),
  setActiveTask: (taskId) => set({ activeTaskId: taskId }),
  setOutput: (outputUrl, thumbUrl = null) => set({ activeOutputUrl: outputUrl, activeThumbUrl: thumbUrl }),
}));
