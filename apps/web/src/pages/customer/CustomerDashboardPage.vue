<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import DefaultLayout from '../../layouts/DefaultLayout.vue';
import StatsCard from '../../components/StatsCard.vue';
import JobRequestCard from '../../components/JobRequestCard.vue';
import { jobRequestApi } from '../../api/jobRequest.api';
import { useAuthStore } from '../../stores/auth.store';
import type { JobRequest } from '@carpenters-ranking/shared';

const router = useRouter();
const authStore = useAuthStore();

const loading = ref(true);
const jobRequests = ref<JobRequest[]>([]);

const stats = computed(() => ({
  total: jobRequests.value.length,
  open: jobRequests.value.filter(jr => jr.status === 'open').length,
  inProgress: jobRequests.value.filter(jr => jr.status === 'in_progress').length,
  completed: jobRequests.value.filter(jr => jr.status === 'completed').length,
}));

const groupedJobRequests = computed(() => ({
  open: jobRequests.value.filter(jr => jr.status === 'open'),
  inProgress: jobRequests.value.filter(jr => jr.status === 'in_progress'),
  completed: jobRequests.value.filter(jr => jr.status === 'completed'),
}));

const loadJobRequests = async () => {
  loading.value = true;
  try {
    const customerId = authStore.user?.customer?.id;
    if (!customerId) {
      console.error('Customer ID not found');
      return;
    }
    const response = await jobRequestApi.getAll({ customerId, sort: 'recent', page: 1, limit: 10 });
    jobRequests.value = response.data.data;
  } catch (err: any) {
    console.error('Failed to load job requests:', err);
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  loadJobRequests();
});
</script>

<template>
  <DefaultLayout>
    <div class="container mx-auto px-4 py-8">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-4xl font-bold mb-2">My Dashboard</h1>
        <p class="text-base-content/70">Track your job requests and offers</p>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="text-center py-16">
        <span class="loading loading-spinner loading-lg text-primary"></span>
        <p class="mt-4 text-base-content/70">Loading dashboard...</p>
      </div>

      <!-- Dashboard Content -->
      <div v-else>
        <!-- Stats Cards -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard title="Total Requests" :value="stats.total" icon="📋" color="primary" />
          <StatsCard title="Open Requests" :value="stats.open" icon="🔓" color="info" />
          <StatsCard title="In Progress" :value="stats.inProgress" icon="⚙️" color="warning" />
          <StatsCard title="Completed" :value="stats.completed" icon="✅" color="success" />
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <!-- Main Content -->
          <div class="lg:col-span-2 space-y-6">
            <!-- Quick Action -->
            <div class="card bg-gradient-to-br from-primary to-primary/80 text-white shadow-lg">
              <div class="card-body">
                <div class="flex items-center justify-between">
                  <div>
                    <h2 class="card-title text-2xl mb-2">Need carpentry work?</h2>
                    <p class="text-white/90">
                      Post a job request and get quotes from local carpenters
                    </p>
                  </div>
                  <button
                    @click="router.push('/dashboard/job-requests/new')"
                    class="btn btn-accent text-white btn-lg"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      class="h-6 w-6"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M12 4v16m8-8H4"
                      />
                    </svg>
                    Post Request
                  </button>
                </div>
              </div>
            </div>

            <!-- Open Job Requests -->
            <div v-if="groupedJobRequests.open.length > 0" class="card bg-base-100 shadow">
              <div class="card-body">
                <h2 class="card-title text-2xl mb-4">
                  Open Requests
                  <span class="badge badge-primary badge-lg ml-2">{{
                    groupedJobRequests.open.length
                  }}</span>
                </h2>
                <div class="space-y-4">
                  <JobRequestCard
                    v-for="jobRequest in groupedJobRequests.open"
                    :key="jobRequest.id"
                    :job-request="jobRequest"
                  >
                    <template #actions>
                      <button
                        @click="router.push(`/dashboard/job-requests/${jobRequest.id}`)"
                        class="btn btn-primary btn-sm"
                      >
                        View Offers
                      </button>
                    </template>
                  </JobRequestCard>
                </div>
              </div>
            </div>

            <!-- In Progress -->
            <div v-if="groupedJobRequests.inProgress.length > 0" class="card bg-base-100 shadow">
              <div class="card-body">
                <h2 class="card-title text-2xl mb-4">
                  In Progress
                  <span class="badge badge-warning badge-lg ml-2">{{
                    groupedJobRequests.inProgress.length
                  }}</span>
                </h2>
                <div class="space-y-4">
                  <JobRequestCard
                    v-for="jobRequest in groupedJobRequests.inProgress"
                    :key="jobRequest.id"
                    :job-request="jobRequest"
                  >
                    <template #actions>
                      <button
                        @click="router.push(`/dashboard/job-requests/${jobRequest.id}`)"
                        class="btn btn-outline btn-sm"
                      >
                        View Details
                      </button>
                    </template>
                  </JobRequestCard>
                </div>
              </div>
            </div>

            <!-- Completed -->
            <div v-if="groupedJobRequests.completed.length > 0" class="card bg-base-100 shadow">
              <div class="card-body">
                <h2 class="card-title text-2xl mb-4">
                  Completed
                  <span class="badge badge-success badge-lg ml-2">{{
                    groupedJobRequests.completed.length
                  }}</span>
                </h2>
                <div class="space-y-4">
                  <JobRequestCard
                    v-for="jobRequest in groupedJobRequests.completed"
                    :key="jobRequest.id"
                    :job-request="jobRequest"
                  >
                    <template #actions>
                      <button
                        @click="router.push(`/dashboard/job-requests/${jobRequest.id}`)"
                        class="btn btn-outline btn-sm"
                      >
                        View Details
                      </button>
                    </template>
                  </JobRequestCard>
                </div>
              </div>
            </div>

            <!-- Empty State -->
            <div v-if="jobRequests.length === 0" class="card bg-base-100 shadow">
              <div class="card-body text-center py-16">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  class="h-24 w-24 mx-auto text-base-content/30"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                <h3 class="text-xl font-semibold mt-4">No job requests yet</h3>
                <p class="text-base-content/70 mt-2 mb-6">
                  Get started by posting your first job request
                </p>
                <button @click="router.push('/dashboard/job-requests/new')" class="btn btn-primary">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    class="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M12 4v16m8-8H4"
                    />
                  </svg>
                  Post Job Request
                </button>
              </div>
            </div>
          </div>

          <!-- Sidebar -->
          <div class="space-y-6">
            <!-- Quick Actions -->
            <div class="card bg-base-100 shadow">
              <div class="card-body">
                <h3 class="card-title text-lg mb-4">Quick Actions</h3>
                <div class="space-y-2">
                  <button
                    @click="router.push('/dashboard/job-requests/new')"
                    class="btn btn-primary btn-block"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      class="h-5 w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M12 4v16m8-8H4"
                      />
                    </svg>
                    Post New Request
                  </button>
                  <button @click="router.push('/companies')" class="btn btn-outline btn-block">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      class="h-5 w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                      />
                    </svg>
                    Find Carpenters
                  </button>
                  <button
                    @click="router.push('/dashboard/saved-companies')"
                    class="btn btn-outline btn-block"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      class="h-5 w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                      />
                    </svg>
                    Saved Companies
                  </button>
                </div>
              </div>
            </div>

            <!-- How It Works -->
            <div class="card bg-base-100 shadow">
              <div class="card-body">
                <h3 class="card-title text-lg mb-4">How It Works</h3>
                <div class="space-y-4">
                  <div class="flex gap-3">
                    <div
                      class="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold"
                    >
                      1
                    </div>
                    <div>
                      <p class="font-medium">Post Your Request</p>
                      <p class="text-sm text-base-content/70">Describe what you need</p>
                    </div>
                  </div>
                  <div class="flex gap-3">
                    <div
                      class="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold"
                    >
                      2
                    </div>
                    <div>
                      <p class="font-medium">Receive Offers</p>
                      <p class="text-sm text-base-content/70">Compare quotes from pros</p>
                    </div>
                  </div>
                  <div class="flex gap-3">
                    <div
                      class="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold"
                    >
                      3
                    </div>
                    <div>
                      <p class="font-medium">Choose & Hire</p>
                      <p class="text-sm text-base-content/70">Accept the best offer</p>
                    </div>
                  </div>
                  <div class="flex gap-3">
                    <div
                      class="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold"
                    >
                      4
                    </div>
                    <div>
                      <p class="font-medium">Leave a Review</p>
                      <p class="text-sm text-base-content/70">Share your experience</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Tips -->
            <div class="card bg-primary/10 border border-primary/20">
              <div class="card-body">
                <h3 class="card-title text-lg mb-2">💡 Tips</h3>
                <ul class="list-disc list-inside space-y-1 text-sm text-base-content/80">
                  <li>Be detailed in requests</li>
                  <li>Add reference photos</li>
                  <li>Respond to offers quickly</li>
                  <li>Check company ratings</li>
                  <li>Read past reviews</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </DefaultLayout>
</template>
