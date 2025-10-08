import type { CreateReview, ReviewResponse, ReviewStats } from '@carpenters-ranking/shared';
import { apiClient } from './client';

// Extended type for frontend display (with serialized dates)
export interface Review extends Omit<ReviewResponse, 'createdAt' | 'updatedAt'> {
  createdAt: string;
  updatedAt: string;
}

export interface ReviewWithCustomer extends Review {
  customer: {
    id: string;
    firstName: string | null;
    lastName: string | null;
  };
}

export const reviewApi = {
  // Create review for company
  create(companyId: string, data: CreateReview) {
    return apiClient.post<{ data: Review }>(`/reviews/companies/${companyId}`, data);
  },

  // Get reviews for company
  getByCompanyId(
    companyId: string,
    params?: { page?: number; limit?: number; sort?: 'recent' | 'highest_rated' | 'lowest_rated' }
  ) {
    return apiClient.get<{
      data: ReviewWithCustomer[];
      pagination: { page: number; limit: number; total: number; totalPages: number };
    }>(`/reviews/companies/${companyId}`, { params });
  },

  // Get review stats for company
  getStats(companyId: string) {
    return apiClient.get<{ data: ReviewStats }>(`/reviews/companies/${companyId}/stats`);
  },
};
