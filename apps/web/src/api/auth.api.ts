import { apiClient } from './client';

export interface RegisterData {
  email: string;
  password: string;
  role: 'customer' | 'company';
  firstName?: string;
  lastName?: string;
  companyName?: string;
  address?: string;
  city?: string;
  zipCode?: string;
  phone?: string;
  description?: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface User {
  id: string;
  email: string;
  role: 'customer' | 'company' | 'admin';
  customer?: {
    id: string;
    firstName: string | null;
    lastName: string | null;
  };
  company?: {
    id: string;
    name: string;
    logoUrl: string | null;
  };
}

export const authApi = {
  register: (data: RegisterData) =>
    apiClient.post('/auth/register', data),

  login: (data: LoginData) =>
    apiClient.post<{ user: User }>('/auth/login', data),

  logout: () =>
    apiClient.post('/auth/logout'),

  refresh: () =>
    apiClient.post('/auth/refresh'),

  getMe: () =>
    apiClient.get<{ user: User }>('/auth/me'),
};
