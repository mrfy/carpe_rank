import { apiClient } from './client';

export interface Company {
  id: string;
  userId: string;
  name: string;
  description: string | null;
  address: string | null;
  city: string | null;
  zipCode: string | null;
  phone: string | null;
  avgRating: number;
  totalReviews: number;
  createdAt: string;
  updatedAt: string;
}

export interface CompanyWithSpecializations extends Company {
  specializations: Array<{ id: string; name: string }>;
}

export interface CompanySearchParams {
  search?: string;
  specialization?: string;
  location?: string;
  zipCode?: string;
  rating?: number;
  page?: number;
  limit?: number;
}

export interface CompanyStats {
  avgRating: number;
  totalReviews: number;
  totalProjects: number;
  ratingDistribution: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
}

export interface Specialization {
  id: string;
  name: string;
  description: string | null;
}

export interface UpdateCompanyProfileData {
  name?: string;
  description?: string;
  address?: string;
  city?: string;
  zipCode?: string;
  phone?: string;
}

export const companyApi = {
  // Search companies
  search(params: CompanySearchParams) {
    return apiClient.get<{
      data: CompanyWithSpecializations[];
      pagination: { page: number; limit: number; total: number; totalPages: number };
    }>('/companies', { params });
  },

  // Get company by ID
  getById(id: string) {
    return apiClient.get<{ company: CompanyWithSpecializations }>(`/companies/${id}`);
  },

  // Get company stats
  getStats(id: string) {
    return apiClient.get<{ stats: CompanyStats }>(`/companies/${id}/stats`);
  },

  // Update company profile (authenticated)
  updateProfile(data: UpdateCompanyProfileData) {
    return apiClient.put<{ data: Company }>('/companies/me/profile', data);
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
