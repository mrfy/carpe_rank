<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import DefaultLayout from '../../layouts/DefaultLayout.vue';
import StatusBadge from '../../components/StatusBadge.vue';
import OfferCard from '../../components/OfferCard.vue';
import { jobRequestApi } from '../../api/jobRequest.api';
import { offerApi } from '../../api/offer.api';
import type { JobRequest, OfferResponse } from '@carpenters-ranking/shared';
import { useAuthStore } from '../../stores/auth.store';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

const jobRequestId = computed(() => route.params.id as string);

const loading = ref(true);
const error = ref<string | null>(null);
const jobRequest = ref<JobRequest | null>(null);
const offers = ref<OfferResponse[]>([]);
const loadingOffers = ref(false);
const acceptingOffer = ref(false);

// Sort and filter options
const sortBy = ref<'price' | 'rating' | 'date'>('date');
const sortOrder = ref<'asc' | 'desc'>('desc');

const sortedOffers = computed(() => {
  const sorted = [...offers.value];
  sorted.sort((a, b) => {
    let comparison = 0;
    if (sortBy.value === 'price') {
      comparison = (Number(a.price) || 0) - (Number(b.price) || 0);
    } else if (sortBy.value === 'rating') {
      comparison = (b.company?.avgRating || 0) - (a.company?.avgRating || 0);
    } else {
      comparison = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
    return sortOrder.value === 'asc' ? comparison : -comparison;
  });
  return sorted;
});

const loadJobRequest = async () => {
  loading.value = true;
  error.value = null;
  try {
    const response = await jobRequestApi.getById(jobRequestId.value);
    jobRequest.value = response.data.jobRequest;
  } catch (err: any) {
    error.value = err.response?.data?.message || 'Failed to load job request';
  } finally {
    loading.value = false;
  }
};

const loadOffers = async () => {
  loadingOffers.value = true;
  try {
    const response = await offerApi.getAll({
      jobRequestId: jobRequestId.value,
      page: 1,
      limit: 10,
      sort: 'recent',
    });
    offers.value = response.data.data;
  } catch (err: any) {
    console.error('Failed to load offers:', err);
  } finally {
    loadingOffers.value = false;
  }
};

const handleAcceptOffer = async (offerId: string) => {
  if (
    !confirm('Are you sure you want to accept this offer? This will mark other offers as declined.')
  ) {
    return;
  }

  acceptingOffer.value = true;
  try {
    await offerApi.accept(offerId);
    // Reload data
    await Promise.all([loadJobRequest(), loadOffers()]);
  } catch (err: any) {
    alert(err.response?.data?.message || 'Failed to accept offer');
  } finally {
    acceptingOffer.value = false;
  }
};

const deleteJobRequest = async () => {
  if (!confirm('Are you sure you want to delete this job request? This action cannot be undone.')) {
    return;
  }

  try {
    await jobRequestApi.delete(jobRequestId.value);
    router.push('/customer/dashboard');
  } catch (err: any) {
    alert(err.response?.data?.message || 'Failed to delete job request');
  }
};

const canEdit = computed(() => {
  return (
    jobRequest.value?.status === 'open' &&
    authStore.user?.customer?.id === jobRequest.value?.customerId
  );
});

const canDelete = computed(() => {
  return authStore.user?.customer?.id === jobRequest.value?.customerId;
});

const acceptedOffer = computed(() => {
  return offers.value.find(offer => offer.status === 'accepted');
});

const canLeaveReview = computed(() => {
  return jobRequest.value?.status === 'completed' && acceptedOffer.value;
});

const handleLeaveReview = () => {
  if (acceptedOffer.value) {
    router.push({
      name: 'create-review',
      query: {
        companyId: acceptedOffer.value.companyId,
        offerId: acceptedOffer.value.id,
      },
    });
  }
};

onMounted(() => {
  Promise.all([loadJobRequest(), loadOffers()]);
});
</script>

<template>
  <DefaultLayout>
    <!-- Loading State -->
    <div v-if="loading" class="container mx-auto px-4 py-16 text-center">
      <span class="loading loading-spinner loading-lg text-primary"></span>
      <p class="mt-4 text-base-content/70">Loading job request...</p>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="container mx-auto px-4 py-16">
      <div class="alert alert-error">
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
    </div>

    <!-- Job Request Details -->
    <div v-else-if="jobRequest" class="container mx-auto px-4 py-8">
      <!-- Header -->
      <div class="mb-8">
        <div class="flex items-center gap-4 mb-4">
          <button @click="router.push('/dashboard')" class="btn btn-ghost btn-sm">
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
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Back
          </button>
          <StatusBadge :status="jobRequest.status" />
        </div>

        <h1 class="text-4xl font-bold mb-2">{{ jobRequest.title }}</h1>
        <div class="flex items-center gap-4 text-base-content/70">
          <div class="flex items-center gap-1">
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
                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
              />
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
            <span>{{ jobRequest.city }}</span>
          </div>
          <div class="flex items-center gap-1">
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
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            <span>Posted {{ new Date(jobRequest.createdAt).toLocaleDateString() }}</span>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Main Content -->
        <div class="lg:col-span-2 space-y-6">
          <!-- Job Request Details Card -->
          <div class="card bg-base-100 shadow">
            <div class="card-body">
              <h2 class="card-title text-2xl mb-4">Project Details</h2>

              <!-- Description -->
              <div class="mb-6">
                <h3 class="font-semibold mb-2">Description</h3>
                <p class="text-base-content/80 whitespace-pre-line">{{ jobRequest.description }}</p>
              </div>

              <!-- Images -->
              <div v-if="jobRequest.images && jobRequest.images.length > 0" class="mb-6">
                <h3 class="font-semibold mb-2">Reference Images</h3>
                <div class="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <img
                    v-for="(image, index) in jobRequest.images"
                    :key="index"
                    :src="image"
                    :alt="`Reference ${index + 1}`"
                    class="w-full h-40 object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity"
                  />
                </div>
              </div>

              <!-- Budget -->
              <div v-if="jobRequest.budgetMin && jobRequest.budgetMax">
                <h3 class="font-semibold mb-2">Budget</h3>
                <p class="text-2xl font-bold text-primary">
                  ${{ jobRequest.budgetMin.toLocaleString() }} - ${{
                    jobRequest.budgetMax.toLocaleString()
                  }}
                </p>
              </div>
            </div>
          </div>

          <!-- Offers Section -->
          <div class="card bg-base-100 shadow">
            <div class="card-body">
              <div class="flex items-center justify-between mb-6">
                <h2 class="card-title text-2xl">
                  Offers Received
                  <span class="badge badge-primary badge-lg ml-2">{{ offers.length }}</span>
                </h2>

                <!-- Sort Options -->
                <div v-if="offers.length > 0" class="flex items-center gap-2">
                  <select v-model="sortBy" class="select select-bordered select-sm">
                    <option value="date">Date</option>
                    <option value="price">Price</option>
                    <option value="rating">Rating</option>
                  </select>
                  <button
                    @click="sortOrder = sortOrder === 'asc' ? 'desc' : 'asc'"
                    class="btn btn-sm btn-ghost"
                  >
                    <svg
                      v-if="sortOrder === 'asc'"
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
                        d="M5 15l7-7 7 7"
                      />
                    </svg>
                    <svg
                      v-else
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
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </button>
                </div>
              </div>

              <!-- Loading Offers -->
              <div v-if="loadingOffers" class="text-center py-8">
                <span class="loading loading-spinner loading-md text-primary"></span>
              </div>

              <!-- No Offers -->
              <div v-else-if="offers.length === 0" class="text-center py-12">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  class="h-20 w-20 mx-auto text-base-content/30"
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
                <h3 class="text-xl font-semibold mt-4">No offers yet</h3>
                <p class="text-base-content/70 mt-2">
                  Carpenters will submit offers soon. Check back later!
                </p>
              </div>

              <!-- Offers List -->
              <div v-else class="space-y-4">
                <OfferCard
                  v-for="offer in sortedOffers"
                  :key="offer.id"
                  :offer="offer"
                  :can-accept="jobRequest.status === 'open'"
                  @accept="handleAcceptOffer(offer.id)"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- Sidebar -->
        <div class="space-y-6">
          <!-- Actions Card -->
          <div class="card bg-base-100 shadow">
            <div class="card-body">
              <h3 class="card-title text-lg mb-4">Actions</h3>
              <div class="space-y-2">
                <button
                  v-if="canLeaveReview"
                  class="btn btn-primary btn-block"
                  @click="handleLeaveReview"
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
                      d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
                    />
                  </svg>
                  Leave Review
                </button>
                <button
                  v-if="canEdit"
                  class="btn btn-outline btn-block"
                  @click="router.push(`/dashboard/job-requests/${jobRequest.id}/edit`)"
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
                      d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                    />
                  </svg>
                  Edit Request
                </button>
                <button
                  v-if="canDelete"
                  class="btn btn-error btn-outline btn-block"
                  @click="deleteJobRequest"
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
                  Delete Request
                </button>
              </div>
            </div>
          </div>

          <!-- Summary Card -->
          <div class="card bg-base-100 shadow">
            <div class="card-body">
              <h3 class="card-title text-lg mb-4">Summary</h3>
              <div class="space-y-4">
                <div>
                  <p class="text-sm text-base-content/70">Status</p>
                  <StatusBadge :status="jobRequest.status" class="mt-1" />
                </div>
                <div class="divider my-2"></div>
                <div>
                  <p class="text-sm text-base-content/70">Location</p>
                  <p class="font-medium mt-1">{{ jobRequest.city }}</p>
                  <p class="text-sm text-base-content/60">{{ jobRequest.zipCode }}</p>
                </div>
                <div class="divider my-2"></div>
                <div>
                  <p class="text-sm text-base-content/70">Budget</p>
                  <p class="text-xl font-bold text-primary mt-1">
                    {{
                      jobRequest.budgetMin && jobRequest.budgetMax
                        ? `$${jobRequest.budgetMin.toLocaleString()} - $${jobRequest.budgetMax.toLocaleString()}`
                        : 'Not specified'
                    }}
                  </p>
                </div>
                <div class="divider my-2"></div>
                <div>
                  <p class="text-sm text-base-content/70">Offers Received</p>
                  <p class="text-xl font-bold mt-1">{{ offers.length }}</p>
                </div>
                <div v-if="offers.length > 0" class="divider my-2"></div>
                <div v-if="offers.length > 0">
                  <p class="text-sm text-base-content/70">Price Range</p>
                  <p class="font-medium mt-1">
                    {{
                      (() => {
                        const validPrices = offers
                          .map(o => (typeof o.price === 'number' ? o.price : Number(o.price)))
                          .filter(p => typeof p === 'number' && !isNaN(p));
                        if (!validPrices.length) return 'Not specified';
                        const min = Math.min(...validPrices);
                        const max = Math.max(...validPrices);
                        return min === max
                          ? `$${min.toLocaleString()}`
                          : `$${min.toLocaleString()} - $${max.toLocaleString()}`;
                      })()
                    }}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <!-- Tips Card -->
          <div class="card bg-primary/10 border border-primary/20">
            <div class="card-body">
              <h3 class="card-title text-lg mb-2">💡 Tips</h3>
              <ul class="list-disc list-inside space-y-1 text-sm text-base-content/80">
                <li>Compare offers carefully</li>
                <li>Check company ratings</li>
                <li>Read reviews from past clients</li>
                <li>Ask questions before accepting</li>
                <li>Verify timeline and pricing</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  </DefaultLayout>
</template>
