import { apiClient } from './client';

export interface Project {
  id: string;
  companyId: string;
  title: string;
  description: string | null;
  images: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateProjectData {
  title: string;
  description?: string;
  images: string[];
}

export interface UpdateProjectData {
  title?: string;
  description?: string;
  images?: string[];
}

export const projectApi = {
  // Create project
  create(data: CreateProjectData) {
    return apiClient.post<{ data: Project }>('/projects', data);
  },

  // Get projects by company ID
  getByCompanyId(companyId: string) {
    return apiClient.get<{ projects: Project[] }>(`/projects/company/${companyId}`);
  },

  // Get project by ID
  getById(id: string) {
    return apiClient.get<{ data: Project }>(`/projects/${id}`);
  },

  // Update project
  update(id: string, data: UpdateProjectData) {
    return apiClient.put<{ data: Project }>(`/projects/${id}`, data);
  },

  // Delete project
  delete(id: string) {
    return apiClient.delete(`/projects/${id}`);
  },

  // Upload project images
  uploadImages(files: File[]) {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append('files', file);
    });

    return apiClient.post<{ data: { urls: string[] } }>('/projects/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
};
