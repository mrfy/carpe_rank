import { apiClient } from './client';
import type { CompanyWithSpecializations } from './company.api';

export const favoriteApi = {
  // Get all favorited companies
  getAll() {
    return apiClient.get<{ data: CompanyWithSpecializations[] }>('/favorites');
  },

  // Add a company to favorites
  add(companyId: string) {
    return apiClient.post('/favorites', { companyId });
  },

  // Remove a company from favorites
  remove(companyId: string) {
    return apiClient.delete(`/favorites/${companyId}`);
  },

  // Check if a company is favorited
  check(companyId: string) {
    return apiClient.get<{ isFavorited: boolean }>(`/favorites/${companyId}/check`);
  },
};
