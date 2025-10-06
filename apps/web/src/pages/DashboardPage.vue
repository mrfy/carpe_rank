<script setup lang="ts">
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth.store';
import CompanyDashboardPage from './company/CompanyDashboardPage.vue';
import CustomerDashboardPage from './customer/CustomerDashboardPage.vue';
import AdminDashboardPage from './admin/AdminDashboardPage.vue';

const router = useRouter();
const authStore = useAuthStore();

// Route to role-specific dashboard if needed
onMounted(() => {
  // This component acts as a router - it renders the correct dashboard
  // based on the user's role
});
</script>

<template>
  <AdminDashboardPage v-if="authStore.user?.role === 'admin'" />
  <CompanyDashboardPage v-else-if="authStore.isCompany" />
  <CustomerDashboardPage v-else-if="authStore.isCustomer" />
  <div v-else class="container mx-auto px-4 py-16 text-center">
    <h1 class="text-4xl font-bold mb-8">Dashboard</h1>
    <p class="text-base-content/70">Loading...</p>
  </div>
</template>
