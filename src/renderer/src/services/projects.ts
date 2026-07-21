import { fetchApi } from './api';

export interface Project {
  id: string;
  name: string;
  description: string;
  settings_json?: string;
  created_at: string;
  updated_at: string;
}

export interface ProjectDetail {
  project: Project;
  generations: any[];
}

export const projectService = {
  listProjects: () => {
    return fetchApi<{ projects: Project[] }>('/api/projects/');
  },

  createProject: (data: { name: string; description?: string }) => {
    return fetchApi<{ project: Project }>('/api/projects/', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  getProject: (projectId: string) => {
    return fetchApi<ProjectDetail>(`/api/projects/${projectId}`);
  },

  updateProject: (projectId: string, data: { name?: string; description?: string; settings_json?: string }) => {
    return fetchApi<Project>(`/api/projects/${projectId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  deleteProject: (projectId: string) => {
    return fetchApi<{ status: string; project_id: string }>(`/api/projects/${projectId}`, {
      method: 'DELETE',
    });
  },
};
