import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/auth.store';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('../pages/HomePage.vue'),
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('../pages/auth/LoginPage.vue'),
      meta: { guest: true },
    },
    {
      path: '/register',
      name: 'register',
      component: () => import('../pages/auth/RegisterPage.vue'),
      meta: { guest: true },
    },
    {
      path: '/companies',
      name: 'companies',
      component: () => import('../pages/companies/CompanyListPage.vue'),
    },
    {
      path: '/companies/:id',
      name: 'company-profile',
      component: () => import('../pages/companies/CompanyProfilePage.vue'),
    },
    {
      path: '/dashboard',
      name: 'dashboard',
      component: () => import('../pages/DashboardPage.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/dashboard/job-requests/new',
      name: 'create-job-request',
      component: () => import('../pages/customer/CreateJobRequestPage.vue'),
      meta: { requiresAuth: true, requiresRole: 'customer' },
    },
    {
      path: '/dashboard/job-requests/:id',
      name: 'job-request-details',
      component: () => import('../pages/customer/JobRequestDetailsPage.vue'),
      meta: { requiresAuth: true, requiresRole: 'customer' },
    },
    {
      path: '/dashboard/job-requests/:id/edit',
      name: 'edit-job-request',
      component: () => import('../pages/customer/EditJobRequestPage.vue'),
      meta: { requiresAuth: true, requiresRole: 'customer' },
    },
    {
      path: '/reviews/new',
      name: 'create-review',
      component: () => import('../pages/customer/ReviewFormPage.vue'),
      meta: { requiresAuth: true, requiresRole: 'customer' },
    },
    {
      path: '/dashboard/saved-companies',
      name: 'saved-companies',
      component: () => import('../pages/customer/SavedCompaniesPage.vue'),
      meta: { requiresAuth: true, requiresRole: 'customer' },
    },
    {
      path: '/dashboard/company/profile',
      name: 'company-settings',
      component: () => import('../pages/company/CompanyProfileEditPage.vue'),
      meta: { requiresAuth: true, requiresRole: 'company' },
    },
    {
      path: '/dashboard/company/projects',
      name: 'company-projects',
      component: () => import('../pages/company/ProjectManagementPage.vue'),
      meta: { requiresAuth: true, requiresRole: 'company' },
    },
    {
      path: '/dashboard/company/job-requests',
      name: 'browse-job-requests',
      component: () => import('../pages/company/BrowseJobRequestsPage.vue'),
      meta: { requiresAuth: true, requiresRole: 'company' },
    },
    {
      path: '/dashboard/company/job-requests/:id',
      name: 'company-job-request-detail',
      component: () => import('../pages/company/JobRequestDetailPage.vue'),
      meta: { requiresAuth: true, requiresRole: 'company' },
    },
    {
      path: '/dashboard/company/offers',
      name: 'company-offers',
      component: () => import('../pages/company/OffersManagementPage.vue'),
      meta: { requiresAuth: true, requiresRole: 'company' },
    },
    {
      path: '/admin/users',
      name: 'admin-users',
      component: () => import('../pages/admin/UserManagementPage.vue'),
      meta: { requiresAuth: true, requiresRole: 'admin' },
    },
  ],
});

// Navigation guards
router.beforeEach(async (to, _from, next) => {
  const authStore = useAuthStore();

  // Try to fetch user if not already loaded
  if (!authStore.user && !authStore.loading) {
    await authStore.fetchUser();
  }

  // Check if route requires authentication
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next({ name: 'login', query: { redirect: to.fullPath } });
    return;
  }

  // Check if route is for guests only (login/register)
  if (to.meta.guest && authStore.isAuthenticated) {
    next({ name: 'dashboard' });
    return;
  }

  // Check role-based access
  if (to.meta.requiresRole) {
    const requiredRole = to.meta.requiresRole as string;
    if (authStore.user?.role !== requiredRole) {
      next({ name: 'dashboard' });
      return;
    }
  }

  next();
});

export default router;
