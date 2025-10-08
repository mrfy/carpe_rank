import type {
  CreateOffer,
  UpdateOffer,
  ListOffersInput,
  OfferResponse,
} from '@carpenters-ranking/shared';
import { apiClient } from './client';

// Extended type for frontend display (with serialized dates)

export interface OfferWithJobRequest extends OfferResponse {
  jobRequest: {
    id: string;
    title: string;
    zipCode: string;
  };
}

export const offerApi = {
  // Create offer for job request
  create(jobRequestId: string, data: CreateOffer) {
    return apiClient.post<{ data: OfferResponse }>(
      `/offers/job-requests/${jobRequestId}/offers`,
      data
    );
  },

  // Get all offers (with filters)
  getAll(params?: ListOffersInput) {
    return apiClient.get<{
      data: (OfferResponse | OfferWithJobRequest)[];
      pagination: { page: number; limit: number; total: number; totalPages: number };
    }>('/offers', { params });
  },

  // Get offer by ID
  getById(id: string) {
    return apiClient.get<{ data: OfferResponse & OfferWithJobRequest }>(`/offers/${id}`);
  },

  // Update offer
  update(id: string, data: UpdateOffer) {
    return apiClient.put<{ data: OfferResponse }>(`/offers/${id}`, data);
  },

  // Delete (withdraw) offer
  delete(id: string) {
    return apiClient.delete(`/offers/${id}`);
  },

  // Accept offer
  accept(id: string) {
    return apiClient.post<{ data: OfferResponse }>(`/offers/${id}/accept`);
  },
};
