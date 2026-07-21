import { fetchApi } from './api';

export interface SystemInfo {
  cpu_count: number;
  cpu_percent: number;
  ram_total_gb: number;
  ram_used_gb: number;
  ram_percent: number;
  disk_total_gb: number;
  disk_used_gb: number;
  disk_free_gb: number;
  data_dir: string;
  outputs_dir: string;
}

export interface GpuStatus {
  available: boolean;
  name: string;
  vram_total_mb: number;
  vram_used_mb: number;
  vram_free_mb: number;
  vram_percent: number;
  temperature_c: number;
  utilization_percent: number;
}

export const settingsService = {
  getSettings: () => {
    return fetchApi<Record<string, string>>('/api/settings/');
  },

  getSetting: (key: string, defaultValue?: string) => {
    return fetchApi<{ key: string; value: string }>(`/api/settings/${key}?default=${encodeURIComponent(defaultValue || '')}`);
  },

  setSetting: (key: string, value: string) => {
    return fetchApi<{ key: string; value: string }>('/api/settings/', {
      method: 'PUT',
      body: JSON.stringify({ key, value }),
    });
  },

  deleteSetting: (key: string) => {
    return fetchApi<{ status: string; key: string }>(`/api/settings/${key}`, {
      method: 'DELETE',
    });
  },

  getGpuStatus: () => {
    return fetchApi<GpuStatus>('/api/settings/system/gpu');
  },

  getSystemInfo: () => {
    return fetchApi<SystemInfo>('/api/settings/system/info');
  },

  getHistory: (limit: number = 50, offset: number = 0) => {
    return fetchApi<{ generations: any[]; total: number }>(`/api/history?limit=${limit}&offset=${offset}`);
  },
};
