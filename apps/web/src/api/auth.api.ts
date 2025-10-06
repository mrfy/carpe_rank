import type { RegisterInput, LoginInput } from "@carpenters-ranking/shared";
import { apiClient } from "./client";

// Extended user type for frontend (includes customer/company details)
export interface User {
  id: string;
  email: string;
  role: "customer" | "company" | "admin";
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
  register: (data: RegisterInput) => apiClient.post("/auth/register", data),

  login: (data: LoginInput) =>
    apiClient.post<{ user: User }>("/auth/login", data),

  logout: () => apiClient.post("/auth/logout"),

  refresh: () => apiClient.post("/auth/refresh"),

  getMe: () => apiClient.get<{ user: User }>("/auth/me"),
};
