<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import DefaultLayout from '../../layouts/DefaultLayout.vue';
import StatsCard from '../../components/StatsCard.vue';
import { adminApi, type PlatformStats } from '../../api/admin.api';

const router = useRouter();

const loading = ref(true);
const error = ref<string | null>(null);
const stats = ref<PlatformStats | null>(null);

const loadStats = async () => {
  loading.value = true;
  error.value = null;
  try {
    const response = await adminApi.getStats();
    stats.value = response.data.data;
  } catch (err: any) {
    error.value = err.response?.data?.message || 'Failed to load statistics';
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  loadStats();
});
</script>

<template>
  <DefaultLayout>
    <div class="container mx-auto px-4 py-8">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-4xl font-bold mb-2">Admin Dashboard</h1>
        <p class="text-base-content/70">Platform overview and statistics</p>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="text-center py-16">
        <span class="loading loading-spinner loading-lg text-primary"></span>
        <p class="mt-4 text-base-content/70">Loading statistics...</p>
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="alert alert-error">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 shrink-0 stroke-current" fill="none" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span>{{ error }}</span>
      </div>

      <!-- Dashboard Content -->
      <div v-else-if="stats">
        <!-- User Statistics -->
        <div class="mb-8">
          <h2 class="text-2xl font-bold mb-4">User Statistics</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatsCard
              title="Total Users"
              :value="stats.totalUsers"
              icon="👥"
              color="primary"
            />
            <StatsCard
              title="Customers"
              :value="stats.totalCustomers"
              icon="🧑"
              color="info"
            />
            <StatsCard
              title="Companies"
              :value="stats.totalCompanies"
              icon="🏢"
              color="success"
            />
            <StatsCard
              title="Average Rating"
              :value="stats.averageRating.toFixed(1)"
              icon="⭐"
              color="warning"
            />
          </div>
        </div>

        <!-- Activity Statistics -->
        <div class="mb-8">
          <h2 class="text-2xl font-bold mb-4">Platform Activity</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatsCard
              title="Total Job Requests"
              :value="stats.totalJobRequests"
              icon="📋"
              color="primary"
            />
            <StatsCard
              title="Open Requests"
              :value="stats.openJobRequests"
              icon="🔓"
              color="info"
            />
            <StatsCard
              title="Total Offers"
              :value="stats.totalOffers"
              icon="💼"
              color="success"
            />
            <StatsCard
              title="Total Reviews"
              :value="stats.totalReviews"
              icon="✍️"
              color="warning"
            />
          </div>
        </div>

        <!-- Content Statistics -->
        <div class="mb-8">
          <h2 class="text-2xl font-bold mb-4">Content</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatsCard
              title="Total Projects"
              :value="stats.totalProjects"
              icon="🖼️"
              color="accent"
            />
          </div>
        </div>

        <!-- Quick Actions -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <!-- User Management -->
          <div class="card bg-base-100 shadow-xl">
            <div class="card-body">
              <h2 class="card-title text-2xl mb-4">User Management</h2>
              <p class="text-base-content/70 mb-4">
                View, manage, and moderate all users on the platform
              </p>
              <button
                @click="router.push('/admin/users')"
                class="btn btn-primary"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
                Manage Users
              </button>
            </div>
          </div>

          <!-- Platform Health -->
          <div class="card bg-gradient-to-br from-primary to-primary/80 text-white shadow-xl">
            <div class="card-body">
              <h2 class="card-title text-2xl mb-4">Platform Health</h2>
              <div class="space-y-3">
                <div class="flex items-center justify-between">
                  <span class="font-medium">Active Users</span>
                  <span class="text-2xl font-bold">{{ stats.totalUsers }}</span>
                </div>
                <div class="flex items-center justify-between">
                  <span class="font-medium">Active Job Requests</span>
                  <span class="text-2xl font-bold">{{ stats.openJobRequests }}</span>
                </div>
                <div class="flex items-center justify-between">
                  <span class="font-medium">Platform Rating</span>
                  <span class="text-2xl font-bold">{{ stats.averageRating.toFixed(1) }}/5</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </DefaultLayout>
</template>
