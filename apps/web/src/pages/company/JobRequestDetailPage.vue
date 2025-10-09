<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import DefaultLayout from '../../layouts/DefaultLayout.vue';
import StatusBadge from '../../components/StatusBadge.vue';
import { jobRequestApi } from '../../api/jobRequest.api';
import { offerApi } from '../../api/offer.api';
import { useAuthStore } from '../../stores/auth.store';
import type { JobRequest, OfferResponse } from '@carpenters-ranking/shared';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

const jobRequest = ref<JobRequest | null>(null);
const myOffers = ref<OfferResponse[]>([]);
const loading = ref(true);
const submitting = ref(false);
const error = ref<string | null>(null);

// Offer form
const offerForm = ref({
  price: null as number | null,
  timeline: '',
  message: '',
});

const formErrors = ref({
  price: '',
  timeline: '',
  message: '',
});

const hasExistingOffer = computed(() => myOffers.value.length > 0);
const canSubmitOffer = computed(
  () => jobRequest.value?.status === 'open' && !hasExistingOffer.value
);

const loadJobRequest = async () => {
  loading.value = true;
  error.value = null;
  try {
    const requestId = route.params.id as string;
    const response = await jobRequestApi.getById(requestId);
    jobRequest.value = response.data.jobRequest;

    // Load existing offers from this company
    if (authStore.user?.company?.id) {
      const offersResponse = await offerApi.getAll({
        companyId: authStore.user.company.id,
        jobRequestId: requestId,
        page: 1,
        limit: 10,
        sort: 'recent',
      });
      myOffers.value = offersResponse.data.data;
    }
  } catch (err: any) {
    error.value = err.response?.data?.message || 'Failed to load job request';
  } finally {
    loading.value = false;
  }
};

const validateForm = (): boolean => {
  let isValid = true;
  formErrors.value = { price: '', timeline: '', message: '' };

  if (!offerForm.value.price || offerForm.value.price <= 0) {
    formErrors.value.price = 'Please enter a valid price';
    isValid = false;
  }

  if (!offerForm.value.timeline || offerForm.value.timeline.trim() === '') {
    formErrors.value.timeline = 'Please enter a timeline';
    isValid = false;
  }

  if (!offerForm.value.message || offerForm.value.message.trim().length < 20) {
    formErrors.value.message = 'Message must be at least 20 characters';
    isValid = false;
  }

  return isValid;
};

const handleSubmitOffer = async () => {
  if (!validateForm() || !jobRequest.value) return;

  submitting.value = true;
  error.value = null;

  try {
    await offerApi.create(jobRequest.value.id, {
      price: offerForm.value.price!,
      timeline: offerForm.value.timeline,
      message: offerForm.value.message,
    });

    // Reload to show the new offer
    await loadJobRequest();

    // Reset form
    offerForm.value = { price: null, timeline: '', message: '' };
  } catch (err: any) {
    error.value = err.response?.data?.message || 'Failed to submit offer';
  } finally {
    submitting.value = false;
  }
};

const withdrawing = ref(false);

const handleWithdrawOffer = async (offerId: string) => {
  if (!confirm('Are you sure you want to withdraw this offer? This action cannot be undone.')) {
    return;
  }

  withdrawing.value = true;
  error.value = null;

  try {
    await offerApi.delete(offerId);
    // Reload to update the view
    await loadJobRequest();
  } catch (err: any) {
    error.value = err.response?.data?.message || 'Failed to withdraw offer';
  } finally {
    withdrawing.value = false;
  }
};

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

onMounted(() => {
  loadJobRequest();
});
</script>

<template>
  <DefaultLayout>
    <div class="container mx-auto px-4 py-8">
      <!-- Back Button -->
      <button
        @click="router.push('/dashboard/company/job-requests')"
        class="btn btn-ghost btn-sm mb-6"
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
            d="M15 19l-7-7 7-7"
          />
        </svg>
        Back to Job Requests
      </button>

      <!-- Loading State -->
      <div v-if="loading" class="flex justify-center py-16">
        <span class="loading loading-spinner loading-lg text-primary"></span>
      </div>

      <!-- Error State -->
      <div v-else-if="error && !jobRequest" class="alert alert-error">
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

      <!-- Content -->
      <div v-else-if="jobRequest" class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Main Content -->
        <div class="lg:col-span-2 space-y-6">
          <!-- Job Request Details -->
          <div class="card bg-base-100 shadow">
            <div class="card-body">
              <div class="flex items-start justify-between mb-4">
                <div>
                  <h1 class="text-3xl font-bold mb-2">{{ jobRequest.title }}</h1>
                  <div class="flex items-center gap-4 text-sm text-base-content/70">
                    <div class="flex items-center gap-1">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        class="h-4 w-4"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path
                          fill-rule="evenodd"
                          d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
                          clip-rule="evenodd"
                        />
                      </svg>
                      <span>{{ jobRequest.city }}</span>
                    </div>
                    <div class="flex items-center gap-1">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        class="h-4 w-4"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path
                          fill-rule="evenodd"
                          d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z"
                          clip-rule="evenodd"
                        />
                      </svg>
                      <span>Posted {{ formatDate(jobRequest.createdAt.toISOString()) }}</span>
                    </div>
                  </div>
                </div>
                <StatusBadge :status="jobRequest.status" />
              </div>

              <!-- Description -->
              <div class="mb-6">
                <h3 class="text-lg font-semibold mb-2">Description</h3>
                <p class="text-base-content/80 whitespace-pre-wrap">{{ jobRequest.description }}</p>
              </div>

              <!-- Budget -->
              <div class="mb-6">
                <h3 class="text-lg font-semibold mb-2">Budget</h3>
                <p class="text-2xl font-bold text-primary">
                  ${{ jobRequest.budgetMax?.toLocaleString() || 'Not specified' }}
                </p>
              </div>

              <!-- Images -->
              <div v-if="jobRequest.images && jobRequest.images.length > 0" class="mb-6">
                <h3 class="text-lg font-semibold mb-3">Images</h3>
                <div class="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <img
                    v-for="(image, index) in jobRequest.images"
                    :key="index"
                    :src="image"
                    :alt="`Job request image ${index + 1}`"
                    class="w-full h-48 object-cover rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
                  />
                </div>
              </div>
            </div>
          </div>

          <!-- Existing Offers -->
          <div v-if="hasExistingOffer" class="card bg-base-100 shadow">
            <div class="card-body">
              <h2 class="card-title text-2xl mb-4">Your Offer</h2>
              <div
                v-for="offer in myOffers"
                :key="offer.id"
                class="border-2 rounded-lg p-6"
                :class="
                  offer.status === 'pending'
                    ? 'border-primary bg-primary/5'
                    : offer.status === 'accepted'
                      ? 'border-success bg-success/5'
                      : 'border-base-300'
                "
              >
                <div class="flex items-start justify-between mb-4">
                  <div>
                    <p class="text-3xl font-bold text-primary mb-1">
                      ${{ offer.price?.toLocaleString() }}
                    </p>
                    <p class="text-sm text-base-content/70">Timeline: {{ offer.timeline }}</p>
                  </div>
                  <StatusBadge :status="offer.status" />
                </div>
                <div class="mb-4">
                  <h4 class="font-semibold mb-2">Your Message:</h4>
                  <p class="text-base-content/80 bg-base-200 p-3 rounded">{{ offer.message }}</p>
                </div>
                <div class="flex items-center justify-between">
                  <p class="text-xs text-base-content/60">
                    Submitted on {{ formatDate(offer.createdAt.toISOString()) }}
                  </p>
                  <button
                    v-if="offer.status === 'pending'"
                    @click="handleWithdrawOffer(offer.id)"
                    class="btn btn-outline btn-error btn-sm"
                    :disabled="withdrawing"
                  >
                    <span v-if="withdrawing" class="loading loading-spinner loading-xs"></span>
                    <span v-else>Withdraw Offer</span>
                  </button>
                </div>
              </div>

              <!-- Info Message -->
              <div v-if="myOffers[0]?.status === 'pending'" class="alert alert-info mt-4">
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
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <span
                  >Your offer is pending review by the customer. You can withdraw it if
                  needed.</span
                >
              </div>
              <div v-else-if="myOffers[0]?.status === 'accepted'" class="alert alert-success mt-4">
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
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <span
                  >Congratulations! Your offer has been accepted. The customer may contact you
                  soon.</span
                >
              </div>
              <div v-else-if="myOffers[0]?.status === 'declined'" class="alert alert-warning mt-4">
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
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
                <span>Your offer was declined by the customer.</span>
              </div>
            </div>
          </div>

          <!-- Offer Submission Form -->
          <div v-if="canSubmitOffer" class="card bg-base-100 shadow">
            <div class="card-body">
              <h2 class="card-title text-2xl mb-6">Submit Your Offer</h2>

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

              <form @submit.prevent="handleSubmitOffer" class="space-y-6">
                <!-- Price -->
                <div class="form-control w-full">
                  <label class="label">
                    <span class="label-text font-medium"
                      >Your Price (USD) <span class="text-error">*</span></span
                    >
                  </label>
                  <div class="join w-full">
                    <span class="join-item btn btn-disabled">$</span>
                    <input
                      v-model.number="offerForm.price"
                      type="number"
                      placeholder="5000"
                      class="input input-bordered join-item flex-1"
                      :class="{ 'input-error': formErrors.price }"
                      min="0"
                      max="10000000"
                      step="1"
                    />
                  </div>
                  <label v-if="formErrors.price" class="label">
                    <span class="label-text-alt text-error">{{ formErrors.price }}</span>
                  </label>
                </div>

                <!-- Timeline -->
                <div class="form-control w-full">
                  <label class="label">
                    <span class="label-text font-medium"
                      >Timeline <span class="text-error">*</span></span
                    >
                  </label>
                  <input
                    v-model="offerForm.timeline"
                    type="text"
                    placeholder="e.g., 2-3 weeks"
                    class="input input-bordered w-full"
                    :class="{ 'input-error': formErrors.timeline }"
                  />
                  <label v-if="formErrors.timeline" class="label">
                    <span class="label-text-alt text-error">{{ formErrors.timeline }}</span>
                  </label>
                </div>

                <!-- Message -->
                <div class="form-control w-full">
                  <label class="label">
                    <span class="label-text font-medium"
                      >Message to Customer <span class="text-error">*</span></span
                    >
                  </label>
                  <textarea
                    v-model="offerForm.message"
                    class="textarea textarea-bordered h-32 w-full"
                    :class="{ 'textarea-error': formErrors.message }"
                    placeholder="Introduce yourself and explain why you're the best choice for this project..."
                  ></textarea>
                  <label class="label">
                    <span class="label-text-alt text-base-content/60"
                      >{{ offerForm.message.length }} characters (minimum 20)</span
                    >
                    <span v-if="formErrors.message" class="label-text-alt text-error">{{
                      formErrors.message
                    }}</span>
                  </label>
                </div>

                <!-- Submit Button -->
                <div class="flex justify-end pt-2">
                  <button
                    type="submit"
                    class="btn btn-primary text-white px-8"
                    :disabled="submitting"
                  >
                    <span v-if="submitting" class="loading loading-spinner loading-sm"></span>
                    <span v-else>Submit Offer</span>
                  </button>
                </div>
              </form>
            </div>
          </div>

          <!-- Job Not Open Notice -->
          <div v-if="!hasExistingOffer && jobRequest.status !== 'open'" class="alert alert-warning">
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
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
            <span>This job request is no longer accepting offers.</span>
          </div>
        </div>

        <!-- Sidebar -->
        <div class="space-y-6">
          <!-- Customer Info -->
          <div class="card bg-base-100 shadow">
            <div class="card-body">
              <h3 class="card-title text-lg mb-3">Customer Information</h3>
              <div class="space-y-2">
                <div>
                  <p class="text-sm text-base-content/70">Name</p>
                  <p class="font-medium">
                    {{
                      jobRequest.customer?.firstName + ' ' + jobRequest.customer?.lastName ||
                      'Anonymous'
                    }}
                  </p>
                </div>
                <div>
                  <p class="text-sm text-base-content/70">Location</p>
                  <p class="font-medium">{{ jobRequest.city }}</p>
                </div>
                <div v-if="jobRequest.zipCode">
                  <p class="text-sm text-base-content/70">Zip Code</p>
                  <p class="font-medium">{{ jobRequest.zipCode }}</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Job Details -->
          <div class="card bg-base-100 shadow">
            <div class="card-body">
              <h3 class="card-title text-lg mb-3">Job Details</h3>
              <div class="space-y-3">
                <div>
                  <p class="text-sm text-base-content/70">Status</p>
                  <StatusBadge :status="jobRequest.status" />
                </div>
                <div>
                  <p class="text-sm text-base-content/70">Budget</p>
                  <p class="font-bold text-primary text-xl">
                    ${{ jobRequest.budgetMax?.toLocaleString() || 'Not specified' }}
                  </p>
                </div>
                <div>
                  <p class="text-sm text-base-content/70">Posted</p>
                  <p class="font-medium">{{ formatDate(jobRequest.createdAt.toISOString()) }}</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Tips -->
          <div class="card bg-primary/10 border border-primary/20">
            <div class="card-body">
              <h3 class="card-title text-lg mb-2">💡 Tips</h3>
              <ul class="list-disc list-inside space-y-1 text-sm text-base-content/80">
                <li>Be competitive with pricing</li>
                <li>Provide realistic timeline</li>
                <li>Personalize your message</li>
                <li>Highlight relevant experience</li>
                <li>Respond promptly</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  </DefaultLayout>
</template>
