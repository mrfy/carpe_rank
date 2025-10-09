import type { Role } from '@carpenters-ranking/shared';
import { apiClient } from './client';

export interface PlatformStats {
  totalUsers: number;
  totalCustomers: number;
  totalCompanies: number;
  totalJobRequests: number;
  openJobRequests: number;
  totalOffers: number;
  totalReviews: number;
  totalProjects: number;
  averageRating: number;
}

export interface UserWithDetails {
  id: string;
  email: string;
  role: Role;
  createdAt: string;
  customer?: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    phone: string | null;
  } | null;
  company?: {
    id: string;
    name: string;
    city: string | null;
    state: string | null;
  } | null;
}

export const adminApi = {
  // Get platform statistics
  getStats(): Promise<PlatformStats> {
    return apiClient.get<{ data: PlatformStats }>('/admin/stats').then(res => res.data.data);
  },

  // Get all users with optional role filter
  getUsers(params?: { role?: 'customer' | 'company' | 'admin' }) {
    return apiClient.get<{ data: UserWithDetails[] }>('/admin/users', { params });
  },

  // Get user by ID
  getUserById(userId: string) {
    return apiClient.get<{ data: UserWithDetails }>(`/admin/users/${userId}`);
  },

  // Delete user
  deleteUser(userId: string) {
    return apiClient.delete(`/admin/users/${userId}`);
  },
};
