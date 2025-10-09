import type {
  CompanyResponse,
  CompanySearchInput,
  CompanyStats,
  SpecializationResponse,
  UpdateCompanyProfile,
} from '@carpenters-ranking/shared';
import { apiClient } from './client';

// Extended types for frontend display (with serialized dates)

export interface Specialization extends SpecializationResponse {}

export type UpdateCompanyProfileData = UpdateCompanyProfile;

export const companyApi = {
  // Search companies
  search(params: CompanySearchInput) {
    return apiClient.get<{
      data: CompanyResponse[];
      pagination: { page: number; limit: number; total: number; totalPages: number };
    }>('/companies', { params });
  },

  // Get company by ID
  getById(id: string) {
    return apiClient.get<{ company: CompanyResponse }>(`/companies/${id}`);
  },

  // Get company stats
  getStats(id: string): Promise<CompanyStats> {
    return apiClient
      .get<{ stats: CompanyStats }>(`/companies/${id}/stats`)
      .then(res => res.data.stats);
  },

  // Update company profile (authenticated)
  updateProfile(data: UpdateCompanyProfile) {
    return apiClient.put<{ data: CompanyResponse }>('/companies/me/profile', data);
  },

  // Add specialization to company
  addSpecialization(specializationId: string) {
    return apiClient.post('/companies/me/specializations', { specializationId });
  },

  // Remove specialization from company
  removeSpecialization(specializationId: string) {
    return apiClient.delete(`/companies/me/specializations/${specializationId}`);
  },

  // Get all specializations
  getAllSpecializations() {
    return apiClient.get<{ specializations: Specialization[] }>('/companies/specializations/all');
  },
};
