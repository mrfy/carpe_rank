import { apiClient } from './client';

export interface JobRequest {
  id: string;
  customerId: string;
  title: string;
  description: string | null;
  location: string | null;
  zipCode: string | null;
  budget: number | null;
  images: string[] | null;
  status: 'open' | 'in_progress' | 'completed' | 'cancelled';
  createdAt: string;
  updatedAt: string;
}

export interface JobRequestWithOfferCount extends JobRequest {
  offerCount: number;
}

export interface CreateJobRequestData {
  title: string;
  description?: string;
  location?: string;
  zipCode?: string;
  budget?: number;
  images?: string[];
}

export interface UpdateJobRequestData {
  title?: string;
  description?: string;
  location?: string;
  zipCode?: string;
  budget?: number;
  images?: string[];
  status?: 'open' | 'in_progress' | 'completed' | 'cancelled';
}

export interface JobRequestSearchParams {
  status?: 'open' | 'in_progress' | 'completed' | 'cancelled';
  location?: string;
  zipCode?: string;
  page?: number;
  limit?: number;
}

export const jobRequestApi = {
  // Create job request
  create(data: CreateJobRequestData) {
    return apiClient.post<{ message: string; jobRequest: JobRequest }>('/job-requests', data);
  },

  // Get all job requests (with filters)
  getAll(params?: JobRequestSearchParams) {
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
  update(id: string, data: UpdateJobRequestData) {
    return apiClient.put<{ data: JobRequest }>(`/job-requests/${id}`, data);
  },

  // Delete job request
  delete(id: string) {
    return apiClient.delete(`/job-requests/${id}`);
  },
};
