import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { authApi, type User } from '../api/auth.api';
import type { RegisterInput, LoginInput } from '@carpenters-ranking/shared';

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);

  const isAuthenticated = computed(() => !!user.value);
  const isCustomer = computed(() => user.value?.role === 'customer');
  const isCompany = computed(() => user.value?.role === 'company');
  const isAdmin = computed(() => user.value?.role === 'admin');

  async function register(data: RegisterInput) {
    loading.value = true;
    error.value = null;
    try {
      await authApi.register(data);
      // Auto-login after registration
      await login({ email: data.email, password: data.password });
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Registration failed';
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function login(data: LoginInput) {
    loading.value = true;
    error.value = null;
    try {
      const response = await authApi.login(data);
      user.value = response.data.user;
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Login failed';
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function logout() {
    loading.value = true;
    error.value = null;
    try {
      await authApi.logout();
      user.value = null;
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Logout failed';
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function fetchUser() {
    loading.value = true;
    error.value = null;
    try {
      const response = await authApi.getMe();
      user.value = response.data.user;
    } catch (err: any) {
      user.value = null;
      // Don't set error for 401 (not authenticated)
      if (err.response?.status !== 401) {
        error.value = err.response?.data?.message || 'Failed to fetch user';
      }
    } finally {
      loading.value = false;
    }
  }

  function clearError() {
    error.value = null;
  }

  return {
    user,
    loading,
    error,
    isAuthenticated,
    isCustomer,
    isCompany,
    isAdmin,
    register,
    login,
    logout,
    fetchUser,
    clearError,
  };
});
