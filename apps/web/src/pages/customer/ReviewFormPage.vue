<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import DefaultLayout from '../../layouts/DefaultLayout.vue';
import { reviewApi } from '../../api/review.api';
import { offerApi } from '../../api/offer.api';
import { companyApi } from '../../api/company.api';
import type { CompanyResponse, OfferResponse } from '@carpenters-ranking/shared';

const route = useRoute();
const router = useRouter();

const offerId = computed(() => route.query.offerId as string);
const companyId = computed(() => route.query.companyId as string);

const loading = ref(true);
const submitting = ref(false);
const error = ref<string | null>(null);

const offer = ref<OfferResponse | null>(null);
const company = ref<CompanyResponse | null>(null);

// Form data
const rating = ref(0);
const comment = ref('');
const images = ref<string[]>([]);
const uploadingImage = ref(false);

const hoverRating = ref(0);

const loadData = async () => {
  loading.value = true;
  error.value = null;

  try {
    // Load company details
    const companyResponse = await companyApi.getById(companyId.value);
    company.value = companyResponse.data.company;

    // If offerId provided, load offer details to verify it's accepted
    if (offerId.value) {
      const offerResponse = await offerApi.getById(offerId.value);
      offer.value = offerResponse.data.data;

      // Verify offer is accepted
      if (offer.value.status !== 'accepted') {
        error.value = 'You can only review accepted offers';
        return;
      }

      // Verify offer belongs to this company
      if (offer.value.companyId !== companyId.value) {
        error.value = 'Invalid offer for this company';
        return;
      }
    }
  } catch (err: any) {
    error.value = err.response?.data?.message || 'Failed to load data';
  } finally {
    loading.value = false;
  }
};

const setRating = (value: number) => {
  rating.value = value;
};

const handleSubmit = async () => {
  if (rating.value === 0) {
    alert('Please select a rating');
    return;
  }

  if (comment.value.trim().length < 10) {
    alert('Please write a comment (at least 10 characters)');
    return;
  }

  submitting.value = true;
  error.value = null;

  try {
    await reviewApi.create(companyId.value, {
      rating: rating.value,
      comment: comment.value.trim(),
      images: images.value,
      offerId: offerId.value || undefined,
    });

    // Redirect to company profile
    router.push(`/companies/${companyId.value}`);
  } catch (err: any) {
    error.value = err.response?.data?.message || 'Failed to submit review';
  } finally {
    submitting.value = false;
  }
};

const handleImageUpload = async (event: Event) => {
  const target = event.target as HTMLInputElement;
  const files = target.files;

  if (!files || files.length === 0) return;

  // Check total images limit
  if (images.value.length + files.length > 5) {
    alert('You can upload a maximum of 5 images');
    return;
  }

  uploadingImage.value = true;

  try {
    for (const file of Array.from(files)) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        alert(`${file.name} is not an image file`);
        continue;
      }

      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        alert(`${file.name} is too large (max 10MB)`);
        continue;
      }

      // Convert to base64 for preview (in production, you'd upload to server)
      const reader = new FileReader();
      reader.onload = e => {
        const result = e.target?.result as string;
        images.value.push(result);
      };
      reader.readAsDataURL(file);
    }
  } catch (err: any) {
    console.error('Image upload failed:', err);
    alert('Failed to upload image');
  } finally {
    uploadingImage.value = false;
    // Reset input
    target.value = '';
  }
};

const removeImage = (index: number) => {
  images.value.splice(index, 1);
};

onMounted(() => {
  if (!companyId.value) {
    error.value = 'Company ID is required';
    loading.value = false;
    return;
  }
  loadData();
});
</script>

<template>
  <DefaultLayout>
    <div class="container mx-auto px-4 py-8 max-w-3xl">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold mb-2">Write a Review</h1>
        <p class="text-base-content/70">Share your experience with others</p>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="text-center py-16">
        <span class="loading loading-spinner loading-lg text-primary"></span>
        <p class="mt-4 text-base-content/70">Loading...</p>
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="alert alert-error">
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

      <!-- Review Form -->
      <div v-else-if="company" class="space-y-6">
        <!-- Company Info Card -->
        <div class="card bg-base-100 shadow">
          <div class="card-body">
            <div class="flex items-center gap-4">
              <div v-if="company.logoUrl" class="avatar">
                <div class="w-16 h-16 rounded-full">
                  <img :src="company.logoUrl" :alt="company.name" />
                </div>
              </div>
              <div class="avatar placeholder" v-else>
                <div class="bg-primary text-primary-content rounded-full w-16 h-16">
                  <span class="text-2xl font-semibold">{{ company.name[0] }}</span>
                </div>
              </div>
              <div>
                <h2 class="text-xl font-bold">{{ company.name }}</h2>
                <p class="text-base-content/70">{{ company.city }}, {{ company.state }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Rating Section -->
        <div class="card bg-base-100 shadow">
          <div class="card-body">
            <h3 class="card-title mb-4">Rating</h3>
            <div class="flex flex-col items-center gap-4">
              <div class="flex gap-2">
                <button
                  v-for="star in 5"
                  :key="star"
                  type="button"
                  @click="setRating(star)"
                  @mouseenter="hoverRating = star"
                  @mouseleave="hoverRating = 0"
                  class="transition-transform hover:scale-110"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    class="h-12 w-12"
                    :class="
                      star <= (hoverRating || rating)
                        ? 'text-warning fill-warning'
                        : 'text-base-300'
                    "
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
                </button>
              </div>
              <p v-if="rating > 0" class="text-lg font-semibold">
                {{ rating }} {{ rating === 1 ? 'Star' : 'Stars' }}
              </p>
            </div>
          </div>
        </div>

        <!-- Comment Section -->
        <div class="card bg-base-100 shadow">
          <div class="card-body">
            <h3 class="card-title mb-4">Your Review</h3>
            <textarea
              v-model="comment"
              class="textarea textarea-bordered w-full h-40"
              placeholder="Share your experience with this company... (minimum 10 characters)"
              maxlength="1000"
            ></textarea>
            <div class="flex justify-between text-sm text-base-content/70 mt-2">
              <span>{{ comment.length }}/1000 characters</span>
              <span v-if="comment.length < 10" class="text-error"
                >Minimum 10 characters required</span
              >
            </div>
          </div>
        </div>

        <!-- Photos Section -->
        <div class="card bg-base-100 shadow">
          <div class="card-body">
            <h3 class="card-title mb-4">Photos (Optional)</h3>
            <p class="text-sm text-base-content/70 mb-4">
              Add up to 5 photos to showcase the completed work
            </p>

            <!-- Image Preview -->
            <div v-if="images.length > 0" class="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
              <div v-for="(image, index) in images" :key="index" class="relative">
                <img :src="image" alt="Review image" class="w-full h-32 object-cover rounded-lg" />
                <button
                  type="button"
                  @click="removeImage(index)"
                  class="btn btn-sm btn-circle btn-error absolute top-2 right-2"
                >
                  ✕
                </button>
              </div>
            </div>

            <!-- Upload Button -->
            <div v-if="images.length < 5">
              <label class="btn btn-outline btn-primary">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  class="h-5 w-5 mr-2"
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
                <span v-if="uploadingImage">Uploading...</span>
                <span v-else>Add Photos</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  class="hidden"
                  @change="handleImageUpload"
                  :disabled="uploadingImage || images.length >= 5"
                />
              </label>
              <p class="text-xs text-base-content/70 mt-2">
                {{ 5 - images.length }} photos remaining
              </p>
            </div>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="flex gap-4 justify-end">
          <button type="button" @click="router.back()" class="btn btn-ghost" :disabled="submitting">
            Cancel
          </button>
          <button
            type="button"
            @click="handleSubmit"
            class="btn btn-primary"
            :disabled="submitting || rating === 0 || comment.length < 10"
          >
            <span v-if="submitting" class="loading loading-spinner"></span>
            <span v-else>Submit Review</span>
          </button>
        </div>
      </div>
    </div>
  </DefaultLayout>
</template>
