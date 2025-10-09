<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import DefaultLayout from '../../layouts/DefaultLayout.vue';
import StatsCard from '../../components/StatsCard.vue';
import JobRequestCard from '../../components/JobRequestCard.vue';
import StatusBadge from '../../components/StatusBadge.vue';
import { jobRequestApi } from '../../api/jobRequest.api';
import { offerApi } from '../../api/offer.api';
import { companyApi } from '../../api/company.api';
import { useAuthStore } from '../../stores/auth.store';
import type { JobRequest, OfferResponse } from '@carpenters-ranking/shared';

const router = useRouter();
const authStore = useAuthStore();

const loading = ref(true);
const stats = ref({
  activeOffers: 0,
  pendingOffers: 0,
  acceptedOffers: 0,
  avgRating: 0,
  totalReviews: 0,
});

const availableJobRequests = ref<JobRequest[]>([]);
const myOffers = ref<OfferResponse[]>([]);
const loadingJobRequests = ref(false);

const loadDashboardData = async () => {
  loading.value = true;
  try {
    // Load company stats
    if (authStore.user?.company?.id) {
      const statsResponse = await companyApi.getStats(authStore.user.company.id);
      stats.value.avgRating = statsResponse.stats.avgRating || 0;
      stats.value.totalReviews = statsResponse.stats.totalReviews || 0;
    }

    // Load offers
    const offersResponse = await offerApi.getAll({
      companyId: authStore.user?.company?.id,
      page: 1,
      limit: 10,
      sort: 'recent',
    });
    myOffers.value = offersResponse.data.data;

    if (authStore.user?.company?.id) {
      // Calculate offer stats
      stats.value.activeOffers = myOffers.value.filter(o => o.status === 'pending').length;
      stats.value.pendingOffers = myOffers.value.filter(o => o.status === 'pending').length;
      stats.value.acceptedOffers = myOffers.value.filter(o => o.status === 'accepted').length;
    }
  } catch (err: any) {
    console.error('Failed to load dashboard data:', err);
  } finally {
    loading.value = false;
  }
};

const loadAvailableJobRequests = async () => {
  loadingJobRequests.value = true;
  try {
    const response = await jobRequestApi.getAll({
      status: 'open',
      limit: 5,
      page: 1,
      sort: 'recent',
    });
    availableJobRequests.value = response.data.data;
  } catch (err: any) {
    console.error('Failed to load job requests:', err);
  } finally {
    loadingJobRequests.value = false;
  }
};

// const recentOffers = computed(() => myOffers.value.slice(0, 5));

const groupedOffers = computed(() => {
  return {
    pending: myOffers.value.filter(o => o.status === 'pending'),
    accepted: myOffers.value.filter(o => o.status === 'accepted'),
    declined: myOffers.value.filter(o => o.status === 'declined'),
  };
});

onMounted(() => {
  Promise.all([loadDashboardData(), loadAvailableJobRequests()]);
});
</script>

<template>
  <DefaultLayout>
    <div class="container mx-auto px-4 py-8">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-4xl font-bold mb-2">Company Dashboard</h1>
        <p class="text-base-content/70">Manage your offers and view opportunities</p>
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
          <StatsCard title="Active Offers" :value="stats.activeOffers" icon="📋" color="primary" />
          <StatsCard
            title="Accepted Offers"
            :value="stats.acceptedOffers"
            icon="✅"
            color="success"
          />
          <StatsCard
            title="Average Rating"
            :value="(stats.avgRating ?? 0).toFixed(1)"
            icon="⭐"
            color="warning"
          />
          <StatsCard title="Total Reviews" :value="stats.totalReviews" icon="💬" color="info" />
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <!-- Main Content -->
          <div class="lg:col-span-2 space-y-6">
            <!-- Available Job Requests -->
            <div class="card bg-base-100 shadow">
              <div class="card-body">
                <div class="flex items-center justify-between mb-4">
                  <h2 class="card-title text-2xl">Available Opportunities</h2>
                  <button
                    @click="router.push('/dashboard/company/job-requests')"
                    class="btn btn-sm btn-ghost"
                  >
                    View All
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      class="h-4 w-4 ml-1"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </button>
                </div>

                <!-- Loading -->
                <div v-if="loadingJobRequests" class="text-center py-8">
                  <span class="loading loading-spinner loading-md text-primary"></span>
                </div>

                <!-- Empty State -->
                <div v-else-if="availableJobRequests.length === 0" class="text-center py-12">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    class="h-16 w-16 mx-auto text-base-content/30"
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
                  <p class="text-base-content/70 mt-4">No job requests available at the moment</p>
                </div>

                <!-- Job Requests List -->
                <div v-else class="space-y-4">
                  <JobRequestCard
                    v-for="jobRequest in availableJobRequests"
                    :key="jobRequest.id"
                    :job-request="jobRequest"
                  >
                    <template #actions>
                      <button
                        @click="router.push(`/dashboard/company/job-requests/${jobRequest.id}`)"
                        class="btn btn-primary btn-sm"
                      >
                        View & Submit Offer
                      </button>
                    </template>
                  </JobRequestCard>
                </div>
              </div>
            </div>

            <!-- Recent Offers -->
            <div class="card bg-base-100 shadow">
              <div class="card-body">
                <div class="flex items-center justify-between mb-4">
                  <h2 class="card-title text-2xl">Recent Offers</h2>
                  <button
                    @click="router.push('/dashboard/company/offers')"
                    class="btn btn-sm btn-ghost"
                  >
                    View All
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      class="h-4 w-4 ml-1"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </button>
                </div>

                <!-- Empty State -->
                <div v-if="myOffers.length === 0" class="text-center py-12">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    class="h-16 w-16 mx-auto text-base-content/30"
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
                  <p class="text-base-content/70 mt-4">You haven't submitted any offers yet</p>
                  <button
                    @click="router.push('/dashboard/company/job-requests')"
                    class="btn btn-primary mt-4"
                  >
                    Browse Job Requests
                  </button>
                </div>

                <!-- Offers Table -->
                <div v-else class="overflow-x-auto">
                  <table class="table">
                    <thead>
                      <tr>
                        <th>Job Request</th>
                        <th>Price</th>
                        <th>Timeline</th>
                        <th>Status</th>
                        <th>Date</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="offer in myOffers" :key="offer.id">
                        <td>
                          <div class="font-medium">{{ offer.jobRequest?.title || 'N/A' }}</div>
                          <div class="text-sm text-base-content/60">
                            {{ offer.jobRequest?.zipCode }}
                          </div>
                        </td>
                        <td class="font-semibold text-primary">
                          ${{ offer.price?.toLocaleString() }}
                        </td>
                        <td>{{ offer.timeline }}</td>
                        <td><StatusBadge :status="offer.status" /></td>
                        <td class="text-sm text-base-content/60">
                          {{ new Date(offer.createdAt).toLocaleDateString() }}
                        </td>
                        <td>
                          <button
                            @click="
                              router.push(`/dashboard/company/job-requests/${offer.jobRequestId}`)
                            "
                            class="btn btn-ghost btn-xs"
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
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
                    @click="router.push('/dashboard/company/job-requests')"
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
                        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                      />
                    </svg>
                    Browse Job Requests
                  </button>
                  <button
                    @click="router.push('/dashboard/company/profile')"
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
                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                      />
                    </svg>
                    Edit Profile
                  </button>
                  <button
                    @click="router.push('/dashboard/company/projects')"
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
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                    Manage Projects
                  </button>
                </div>
              </div>
            </div>

            <!-- Offers Summary -->
            <div class="card bg-base-100 shadow">
              <div class="card-body">
                <h3 class="card-title text-lg mb-4">Offers Summary</h3>
                <div class="space-y-3">
                  <div class="flex items-center justify-between">
                    <div class="flex items-center gap-2">
                      <StatusBadge status="pending" />
                      <span class="text-sm">Pending</span>
                    </div>
                    <span class="font-semibold">{{ groupedOffers.pending.length }}</span>
                  </div>
                  <div class="flex items-center justify-between">
                    <div class="flex items-center gap-2">
                      <StatusBadge status="accepted" />
                      <span class="text-sm">Accepted</span>
                    </div>
                    <span class="font-semibold">{{ groupedOffers.accepted.length }}</span>
                  </div>
                  <div class="flex items-center justify-between">
                    <div class="flex items-center gap-2">
                      <StatusBadge status="declined" />
                      <span class="text-sm">Declined</span>
                    </div>
                    <span class="font-semibold">{{ groupedOffers.declined.length }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Tips -->
            <div class="card bg-primary/10 border border-primary/20">
              <div class="card-body">
                <h3 class="card-title text-lg mb-2">💡 Tips</h3>
                <ul class="list-disc list-inside space-y-1 text-sm text-base-content/80">
                  <li>Respond to requests quickly</li>
                  <li>Keep your profile updated</li>
                  <li>Showcase your best work</li>
                  <li>Provide detailed offers</li>
                  <li>Maintain good ratings</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </DefaultLayout>
</template>
