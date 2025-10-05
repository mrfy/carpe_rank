import { apiClient } from './client';

export interface Offer {
  id: string;
  jobRequestId: string;
  companyId: string;
  price: number;
  timeline: string;
  message: string | null;
  status: 'pending' | 'accepted' | 'declined' | 'withdrawn';
  createdAt: string;
  updatedAt: string;
}

export interface OfferWithCompany extends Offer {
  company: {
    id: string;
    name: string;
    avgRating: number;
    totalReviews: number;
  };
}

export interface OfferWithJobRequest extends Offer {
  jobRequest: {
    id: string;
    title: string;
    location: string | null;
    zipCode: string | null;
    status: string;
  };
}

export interface CreateOfferData {
  price: number;
  timeline: string;
  message?: string;
}

export interface UpdateOfferData {
  price?: number;
  timeline?: string;
  message?: string;
}

export interface OfferSearchParams {
  jobRequestId?: string;
  companyId?: string;
  status?: 'pending' | 'accepted' | 'declined' | 'withdrawn';
  page?: number;
  limit?: number;
}

export const offerApi = {
  // Create offer for job request
  create(jobRequestId: string, data: CreateOfferData) {
    return apiClient.post<{ data: Offer }>(`/offers/job-requests/${jobRequestId}/offers`, data);
  },

  // Get all offers (with filters)
  getAll(params?: OfferSearchParams) {
    return apiClient.get<{
      data: (OfferWithCompany | OfferWithJobRequest)[];
      pagination: { page: number; limit: number; total: number; totalPages: number };
    }>('/offers', { params });
  },

  // Get offer by ID
  getById(id: string) {
    return apiClient.get<{ data: OfferWithCompany & OfferWithJobRequest }>(`/offers/${id}`);
  },

  // Update offer
  update(id: string, data: UpdateOfferData) {
    return apiClient.put<{ data: Offer }>(`/offers/${id}`, data);
  },

  // Delete (withdraw) offer
  delete(id: string) {
    return apiClient.delete(`/offers/${id}`);
  },

  // Accept offer
  accept(id: string) {
    return apiClient.post<{ data: Offer }>(`/offers/${id}/accept`);
  },
};
