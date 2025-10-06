import type {
  CreateJobRequest,
  UpdateJobRequest,
  ListJobRequestsInput,
  JobRequestResponse,
} from '@carpenters-ranking/shared';
import { apiClient } from './client';

// Extended type for frontend display (with serialized dates)
export interface JobRequest extends Omit<JobRequestResponse, 'createdAt' | 'updatedAt'> {
  createdAt: string;
  updatedAt: string;
}

export interface JobRequestWithOfferCount extends JobRequest {
  offerCount: number;
}

export const jobRequestApi = {
  // Create job request
  create(data: CreateJobRequest) {
    return apiClient.post<{ message: string; jobRequest: JobRequest }>('/job-requests', data);
  },

  // Get all job requests (with filters)
  getAll(params?: ListJobRequestsInput) {
    return apiClient.get<{
      data: JobRequestWithOfferCount[];
      pagination: { page: number; limit: number; total: number; totalPages: number };
    }>('/job-requests', { params });
  },

  // Get job request by ID
  getById(id: string) {
    return apiClient.get<{ jobRequest: JobRequestWithOfferCount }>(`/job-requests/${id}`);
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
