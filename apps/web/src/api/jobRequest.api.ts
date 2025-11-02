import type {
  CreateJobRequest,
  UpdateJobRequest,
  ListJobRequestsInput,
} from '@carpenters-ranking/shared';
import type { JobRequestResponseDto, JobRequestListResponseDto } from '@carpenters-ranking/shared';
import { apiClient } from './client';
import { transformDates } from './utils/dateTransform';

// Extended type for frontend display (with serialized dates)

export const jobRequestApi = {
  // Create job request
  async create(data: CreateJobRequest) {
    const response = await apiClient.post<{ message: string; jobRequest: any }>(
      '/job-requests',
      data
    );
    return {
      data: {
        message: response.data.message,
        jobRequest: transformDates<JobRequestResponseDto>(response.data.jobRequest),
      },
    };
  },

  // Get all job requests (with filters)
  async getAll(params?: ListJobRequestsInput) {
    const response = await apiClient.get<any>('/job-requests', { params });
    const transformed = transformDates<JobRequestListResponseDto>(response.data);
    return {
      data: {
        data: transformed.data,
        pagination: transformed.pagination,
      },
    };
  },

  // Get job request by ID
  async getById(id: string) {
    const response = await apiClient.get<{ jobRequest: any }>(`/job-requests/${id}`);
    const transformed = transformDates<JobRequestResponseDto>(response.data.jobRequest);
    return transformed;
  },

  async update(id: string, data: UpdateJobRequest) {
    const response = await apiClient.put<{ data: any }>(`/job-requests/${id}`, data);
    return transformDates<JobRequestResponseDto>(response.data.data);
  },

  // Delete job request
  delete(id: string) {
    return apiClient.delete(`/job-requests/${id}`);
  },
};
