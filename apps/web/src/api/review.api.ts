import { apiClient } from './client';

export interface Review {
  id: string;
  companyId: string;
  customerId: string;
  rating: number;
  comment: string | null;
  images: string[] | null;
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

export interface CreateReviewData {
  rating: number;
  comment?: string;
  images?: string[];
}

export interface ReviewStats {
  avgRating: number;
  totalReviews: number;
  ratingDistribution: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
}

export const reviewApi = {
  // Create review for company
  create(companyId: string, data: CreateReviewData) {
    return apiClient.post<{ data: Review }>(`/reviews/companies/${companyId}`, data);
  },

  // Get reviews for company
  getByCompanyId(companyId: string, params?: { page?: number; limit?: number }) {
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
