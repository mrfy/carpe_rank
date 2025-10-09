<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import DefaultLayout from '../../layouts/DefaultLayout.vue';
import StatusBadge from '../../components/StatusBadge.vue';
import { offerApi } from '../../api/offer.api';
import { useAuthStore } from '../../stores/auth.store';
import type { OfferResponse } from '@carpenters-ranking/shared';

const router = useRouter();
const authStore = useAuthStore();

const offers = ref<OfferResponse[]>([]);
const loading = ref(true);
const error = ref<string | null>(null);
const activeTab = ref<'pending' | 'accepted' | 'declined'>('pending');

const groupedOffers = computed(() => ({
  pending: offers.value.filter(o => o.status === 'pending'),
  accepted: offers.value.filter(o => o.status === 'accepted'),
  declined: offers.value.filter(o => o.status === 'declined'),
}));

const displayedOffers = computed(() => groupedOffers.value[activeTab.value]);

const loadOffers = async () => {
  loading.value = true;
  error.value = null;
  try {
    if (!authStore.user?.company?.id) {
      throw new Error('Company not found');
    }

    const response = await offerApi.getAll({
      companyId: authStore.user.company.id,
      page: 1,
      limit: 10,
      sort: 'recent',
    });
    offers.value = response.data.data;
  } catch (err: any) {
    error.value = err.response?.data?.message || 'Failed to load offers';
  } finally {
    loading.value = false;
  }
};

const handleWithdraw = async (offerId: string) => {
  if (!confirm('Are you sure you want to withdraw this offer? This action cannot be undone.')) {
    return;
  }

  try {
    await offerApi.delete(offerId);
    await loadOffers();
  } catch (err: any) {
    error.value = err.response?.data?.message || 'Failed to withdraw offer';
  }
};

const viewJobRequest = (jobRequestId: string) => {
  router.push(`/dashboard/company/job-requests/${jobRequestId}`);
};

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

onMounted(() => {
  loadOffers();
});
</script>

<template>
  <DefaultLayout>
    <div class="container mx-auto px-4 py-8">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-4xl font-bold mb-2">My Offers</h1>
        <p class="text-base-content/70">Manage all your submitted offers</p>
      </div>

      <!-- Stats Cards -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div class="card bg-base-100 shadow">
          <div class="card-body">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-base-content/70 text-sm">Pending</p>
                <p class="text-3xl font-bold text-warning">{{ groupedOffers.pending.length }}</p>
              </div>
              <div class="w-12 h-12 rounded-full bg-warning/20 flex items-center justify-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  class="h-6 w-6 text-warning"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>

        <div class="card bg-base-100 shadow">
          <div class="card-body">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-base-content/70 text-sm">Accepted</p>
                <p class="text-3xl font-bold text-success">{{ groupedOffers.accepted.length }}</p>
              </div>
              <div class="w-12 h-12 rounded-full bg-success/20 flex items-center justify-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  class="h-6 w-6 text-success"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>

        <div class="card bg-base-100 shadow">
          <div class="card-body">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-base-content/70 text-sm">Declined</p>
                <p class="text-3xl font-bold text-error">{{ groupedOffers.declined.length }}</p>
              </div>
              <div class="w-12 h-12 rounded-full bg-error/20 flex items-center justify-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  class="h-6 w-6 text-error"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Tabs -->
      <div class="tabs tabs-boxed mb-6">
        <a
          class="tab"
          :class="{ 'tab-active': activeTab === 'pending' }"
          @click="activeTab = 'pending'"
        >
          Pending ({{ groupedOffers.pending.length }})
        </a>
        <a
          class="tab"
          :class="{ 'tab-active': activeTab === 'accepted' }"
          @click="activeTab = 'accepted'"
        >
          Accepted ({{ groupedOffers.accepted.length }})
        </a>
        <a
          class="tab"
          :class="{ 'tab-active': activeTab === 'declined' }"
          @click="activeTab = 'declined'"
        >
          Declined ({{ groupedOffers.declined.length }})
        </a>
      </div>

      <!-- Error Alert -->
      <div v-if="error" class="alert alert-error mb-6">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          class="h-6 w-6 shrink-0 stroke-current"
          fill="none"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        <span>{{ error }}</span>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="flex justify-center py-16">
        <span class="loading loading-spinner loading-lg text-primary"></span>
      </div>

      <!-- Empty State -->
      <div v-else-if="displayedOffers.length === 0" class="card bg-base-100 shadow">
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
          <h3 class="text-xl font-semibold mt-4">No {{ activeTab }} offers</h3>
          <p class="text-base-content/70 mt-2">
            {{
              activeTab === 'pending'
                ? 'Browse job requests and submit your first offer!'
                : `You don't have any ${activeTab} offers yet.`
            }}
          </p>
          <button
            v-if="activeTab === 'pending'"
            @click="router.push('/dashboard/company/job-requests')"
            class="btn btn-primary mt-4"
          >
            Browse Job Requests
          </button>
        </div>
      </div>

      <!-- Offers List -->
      <div v-else class="space-y-6">
        <div
          v-for="offer in displayedOffers"
          :key="offer.id"
          class="card bg-base-100 shadow-xl hover:shadow-2xl transition-all duration-200 border border-base-200"
        >
          <div class="card-body p-6">
            <!-- Header -->
            <div
              class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6 pb-6 border-b border-base-200"
            >
              <div class="flex-1">
                <h3 class="text-2xl font-bold mb-3 text-base-content">
                  {{ offer.jobRequest?.title || 'Job Request' }}
                </h3>
                <div class="flex flex-wrap items-center gap-4 text-sm">
                  <div class="flex items-center gap-2 text-base-content/60">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      class="h-5 w-5"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fill-rule="evenodd"
                        d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
                        clip-rule="evenodd"
                      />
                    </svg>
                    <span class="font-medium">{{ offer.jobRequest?.zipCode }}</span>
                  </div>
                  <div class="flex items-center gap-2 text-base-content/60">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      class="h-5 w-5"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fill-rule="evenodd"
                        d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z"
                        clip-rule="evenodd"
                      />
                    </svg>
                    <span class="font-medium"
                      >Submitted {{ formatDate(offer.createdAt.toISOString()) }}</span
                    >
                  </div>
                </div>
              </div>
              <div class="flex-shrink-0">
                <StatusBadge :status="offer.status" />
              </div>
            </div>

            <!-- Offer Comparison -->
            <div class="grid md:grid-cols-2 gap-8 mb-6">
              <!-- Your Offer -->
              <div class="bg-primary/5 rounded-lg p-5 border-2 border-primary/20">
                <div class="flex items-center gap-2 mb-4">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    class="h-5 w-5 text-primary"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                    />
                  </svg>
                  <h4 class="font-bold text-lg text-primary">Your Offer</h4>
                </div>
                <div class="space-y-4">
                  <div>
                    <p class="text-xs uppercase tracking-wider text-base-content/60 mb-1">Price</p>
                    <p class="text-3xl font-bold text-primary">
                      ${{ offer.price?.toLocaleString() }}
                    </p>
                  </div>
                  <div class="divider my-2"></div>
                  <div>
                    <p class="text-xs uppercase tracking-wider text-base-content/60 mb-1">
                      Timeline
                    </p>
                    <p class="text-xl font-semibold">{{ offer.timeline }} days</p>
                  </div>
                </div>
              </div>

              <!-- Customer Budget -->
              <div class="bg-base-200/50 rounded-lg p-5 border-2 border-base-300">
                <div class="flex items-center gap-2 mb-4">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    class="h-5 w-5 text-base-content/70"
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
                  <h4 class="font-bold text-lg">Customer Budget</h4>
                </div>
                <div class="space-y-4">
                  <div>
                    <p class="text-xs uppercase tracking-wider text-base-content/60 mb-1">Budget</p>
                    <p class="text-3xl font-bold">
                      <!-- ${{ offer.jobRequest?.budgetMin?.toLocaleString() || 'N/A' }} -->
                      TODO: Add budget min and max
                    </p>
                  </div>
                  <div class="divider my-2"></div>
                  <div>
                    <p class="text-xs uppercase tracking-wider text-base-content/60 mb-1">
                      Job Status
                    </p>
                    <!-- <StatusBadge :status="offer.jobRequest?.status || 'unknown'" /> -->
                    TODO: Add job request status
                  </div>
                </div>
              </div>
            </div>

            <!-- Message -->
            <div class="mb-6">
              <div class="flex items-center gap-2 mb-3">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  class="h-5 w-5 text-base-content/70"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
                  />
                </svg>
                <h4 class="font-semibold text-base">Your Message</h4>
              </div>
              <div class="bg-base-200 p-4 rounded-lg">
                <p class="text-base-content leading-relaxed whitespace-pre-wrap">
                  {{ offer.message }}
                </p>
              </div>
            </div>

            <!-- Actions -->
            <div class="flex flex-wrap gap-3 pt-4 border-t border-base-200">
              <button
                @click="viewJobRequest(offer.jobRequest?.id || '')"
                class="btn btn-primary btn-md flex-1 sm:flex-none"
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
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                  />
                </svg>
                View Job Request
              </button>
              <button
                v-if="offer.status === 'pending'"
                @click="handleWithdraw(offer.id)"
                class="btn btn-error btn-outline btn-md flex-1 sm:flex-none"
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
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  />
                </svg>
                Withdraw Offer
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </DefaultLayout>
</template>
