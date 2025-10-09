import type { CreateProject, UpdateProject, ProjectResponse } from '@carpenters-ranking/shared';
import { apiClient } from './client';

export const projectApi = {
  // Create project
  create(data: CreateProject) {
    return apiClient.post<{ data: ProjectResponse }>('/projects', data);
  },

  // Get projects by company ID
  getByCompanyId(companyId: string) {
    return apiClient.get<{ projects: ProjectResponse[] }>(`/projects/company/${companyId}`);
  },

  // Get project by ID
  getById(id: string) {
    return apiClient.get<{ data: ProjectResponse }>(`/projects/${id}`);
  },

  // Update project
  update(id: string, data: UpdateProject) {
    return apiClient.put<{ data: ProjectResponse }>(`/projects/${id}`, data);
  },

  // Delete project
  delete(id: string) {
    return apiClient.delete(`/projects/${id}`);
  },

  // Upload project images
  uploadImages(files: File[]) {
    const formData = new FormData();
    files.forEach(file => {
      formData.append('files', file);
    });

    return apiClient.post<{ data: { urls: string[] } }>('/projects/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
};
