<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import DefaultLayout from '../../layouts/DefaultLayout.vue';
import StatusBadge from '../../components/StatusBadge.vue';
import { offerApi, type Offer } from '../../api/offer.api';
import { useAuthStore } from '../../stores/auth.store';

const router = useRouter();
const authStore = useAuthStore();

const offers = ref<Offer[]>([]);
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
    if (!authStore.user?.companyId) {
      throw new Error('Company not found');
    }

    const response = await offerApi.getAll({ companyId: authStore.user.companyId });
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
                <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-warning" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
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
                <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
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
                <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-error" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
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
        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 shrink-0 stroke-current" fill="none" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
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
          <svg xmlns="http://www.w3.org/2000/svg" class="h-24 w-24 mx-auto text-base-content/30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <h3 class="text-xl font-semibold mt-4">No {{ activeTab }} offers</h3>
          <p class="text-base-content/70 mt-2">
            {{ activeTab === 'pending' ? 'Browse job requests and submit your first offer!' : `You don't have any ${activeTab} offers yet.` }}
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
      <div v-else class="space-y-4">
        <div
          v-for="offer in displayedOffers"
          :key="offer.id"
          class="card bg-base-100 shadow hover:shadow-lg transition-shadow"
        >
          <div class="card-body">
            <div class="flex items-start justify-between mb-4">
              <div class="flex-1">
                <h3 class="text-xl font-bold mb-2">{{ offer.jobRequest?.title || 'Job Request' }}</h3>
                <div class="flex items-center gap-4 text-sm text-base-content/70">
                  <div class="flex items-center gap-1">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                      <path fill-rule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clip-rule="evenodd" />
                    </svg>
                    <span>{{ offer.jobRequest?.location }}</span>
                  </div>
                  <div class="flex items-center gap-1">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                      <path fill-rule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clip-rule="evenodd" />
                    </svg>
                    <span>Submitted {{ formatDate(offer.createdAt) }}</span>
                  </div>
                </div>
              </div>
              <StatusBadge :status="offer.status" />
            </div>

            <div class="grid md:grid-cols-2 gap-6 mb-4">
              <!-- Offer Details -->
              <div>
                <h4 class="font-semibold mb-2">Your Offer</h4>
                <div class="space-y-2">
                  <div class="flex items-center justify-between">
                    <span class="text-base-content/70">Price:</span>
                    <span class="text-xl font-bold text-primary">${{ offer.price?.toLocaleString() }}</span>
                  </div>
                  <div class="flex items-center justify-between">
                    <span class="text-base-content/70">Timeline:</span>
                    <span class="font-medium">{{ offer.timeline }}</span>
                  </div>
                </div>
              </div>

              <!-- Job Request Budget -->
              <div>
                <h4 class="font-semibold mb-2">Customer Budget</h4>
                <div class="space-y-2">
                  <div class="flex items-center justify-between">
                    <span class="text-base-content/70">Budget:</span>
                    <span class="text-xl font-bold">${{ offer.jobRequest?.budget?.toLocaleString() || 'N/A' }}</span>
                  </div>
                  <div class="flex items-center justify-between">
                    <span class="text-base-content/70">Status:</span>
                    <StatusBadge :status="offer.jobRequest?.status || 'unknown'" />
                  </div>
                </div>
              </div>
            </div>

            <!-- Message -->
            <div class="mb-4">
              <h4 class="font-semibold mb-1">Your Message:</h4>
              <p class="text-base-content/80 bg-base-200 p-3 rounded">{{ offer.message }}</p>
            </div>

            <!-- Actions -->
            <div class="card-actions justify-end">
              <button
                @click="viewJobRequest(offer.jobRequest?.id || '')"
                class="btn btn-outline btn-sm"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                View Job Request
              </button>
              <button
                v-if="offer.status === 'pending'"
                @click="handleWithdraw(offer.id)"
                class="btn btn-error btn-sm"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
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
