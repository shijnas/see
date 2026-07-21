import { fetchApi } from './api';

export interface GenerationParams {
  prompt: string;
  negative_prompt?: string;
  model_id?: string;
  width?: number;
  height?: number;
  num_frames?: number;
  fps?: number;
  cfg_scale?: number;
  num_inference_steps?: number;
  seed?: number;
  motion_strength?: number;
  camera_motion?: string;
  style_preset?: string;
  reference_image_path?: string;
  enhance_prompt?: boolean;
}

export interface GenerationResponse {
  task_id: string;
  status: string;
  message: string;
}

export const generationService = {
  submitGeneration: (params: GenerationParams) => {
    return fetchApi<GenerationResponse>('/api/generate/', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  },

  cancelGeneration: (taskId: string) => {
    return fetchApi<{ status: string }>(`/api/generate/${taskId}/cancel`, {
      method: 'POST',
    });
  },

  enhancePrompt: (prompt: string, style_preset: string = 'cinematic', camera_motion: string = 'static') => {
    return fetchApi<{ original: string; enhanced: string; negative_prompt: string }>(
      `/api/generate/enhance-prompt?prompt=${encodeURIComponent(prompt)}&style_preset=${encodeURIComponent(style_preset)}&camera_motion=${encodeURIComponent(camera_motion)}`,
      { method: 'POST' }
    );
  },
};
