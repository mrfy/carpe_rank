import type {
  CreateJobRequest,
  UpdateJobRequest,
  ListJobRequestsInput,
  JobRequest,
} from '@carpenters-ranking/shared';
import { apiClient } from './client';

// Extended type for frontend display (with serialized dates)

export const jobRequestApi = {
  // Create job request
  create(data: CreateJobRequest) {
    return apiClient.post<{ message: string; jobRequest: JobRequest }>('/job-requests', data);
  },

  // Get all job requests (with filters)
  getAll(params?: ListJobRequestsInput) {
    return apiClient.get<{
      data: JobRequest[];
      pagination: { page: number; limit: number; total: number; totalPages: number };
    }>('/job-requests', { params });
  },

  // Get job request by ID
  getById(id: string) {
    return apiClient.get<{ jobRequest: JobRequest }>(`/job-requests/${id}`);
  },

  // Update job request
  update(id: string, data: UpdateJobRequest) {
    return apiClient.put<{ data: JobRequest }>(`/job-requests/${id}`, data);
  },

  // Delete job request
  delete(id: string) {
    return apiClient.delete(`/job-requests/${id}`);
  },
};
