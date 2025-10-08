<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import DefaultLayout from '../../layouts/DefaultLayout.vue';
import { jobRequestApi } from '../../api/jobRequest.api';
import { useAuthStore } from '../../stores/auth.store';
import type { JobRequest, UpdateJobRequest } from '@carpenters-ranking/shared';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

const jobRequestId = computed(() => route.params.id as string);

const loading = ref(true);
const submitting = ref(false);
const error = ref<string | null>(null);
const jobRequest = ref<JobRequest | null>(null);

// Form data
const formData = ref<UpdateJobRequest>({
  title: '',
  description: '',
  city: '',
  zipCode: '',
  images: [],
});

// File upload
const selectedFiles = ref<File[]>([]);
const imagePreviewUrls = ref<string[]>([]);

// Load existing job request
const loadJobRequest = async () => {
  loading.value = true;
  error.value = null;
  try {
    const response = await jobRequestApi.getById(jobRequestId.value);
    jobRequest.value = response.data.jobRequest;

    // Populate form with existing data
    formData.value = {
      title: jobRequest.value.title,
      description: jobRequest.value.description || '',
      city: jobRequest.value.city || '',
      zipCode: jobRequest.value.zipCode || '',
      budgetMin: Number(jobRequest.value.budgetMin) || Number(jobRequest.value.budgetMax),
      budgetMax: Number(jobRequest.value.budgetMax) || Number(jobRequest.value.budgetMin),
      images: jobRequest.value.images || [],
    };

    // Load existing images as previews
    if (jobRequest.value.images && jobRequest.value.images.length > 0) {
      imagePreviewUrls.value = [...jobRequest.value.images];
    }
  } catch (err: any) {
    error.value = err.response?.data?.message || 'Failed to load job request';
  } finally {
    loading.value = false;
  }
};

// Validation
const isValid = computed(() => {
  const { title = '', description = '', zipCode = '' } = formData.value || {};
  return title.trim().length > 0 && description.trim().length > 0 && zipCode.trim().length >= 5;
});

// File handling
const handleFileSelect = (event: Event) => {
  const target = event.target as HTMLInputElement;
  if (!target.files) return;

  const files = Array.from(target.files);
  selectedFiles.value = [...selectedFiles.value, ...files];

  // Create preview URLs
  files.forEach(file => {
    const reader = new FileReader();
    reader.onload = e => {
      if (e.target?.result) {
        imagePreviewUrls.value.push(e.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  });
};

const removeImage = (index: number) => {
  // If it's an existing image URL, remove from formData.images
  if (index < (formData.value.images?.length || 0)) {
    formData.value.images?.splice(index, 1);
  } else {
    // If it's a new uploaded file, remove from selectedFiles
    const fileIndex = index - (formData.value.images?.length || 0);
    selectedFiles.value.splice(fileIndex, 1);
  }
  imagePreviewUrls.value.splice(index, 1);
};

// Form submission
const updateJobRequest = async () => {
  if (!authStore.isCustomer) {
    error.value = 'Only customers can edit job requests';
    return;
  }

  if (!isValid.value) {
    error.value = 'Please fill in all required fields';
    return;
  }

  submitting.value = true;
  error.value = null;

  try {
    await jobRequestApi.update(jobRequestId.value, formData.value);

    // TODO: Upload new images if any (requires file upload API integration)
    // For now, we'll skip image upload

    router.push(`/dashboard/job-requests/${jobRequestId.value}`);
  } catch (err: any) {
    error.value = err.response?.data?.message || 'Failed to update job request';
  } finally {
    submitting.value = false;
  }
};

const cancelEdit = () => {
  router.push(`/dashboard/job-requests/${jobRequestId.value}`);
};

onMounted(() => {
  loadJobRequest();
});
</script>

<template>
  <DefaultLayout>
    <div class="container mx-auto px-4 py-8 max-w-4xl">
      <!-- Loading State -->
      <div v-if="loading" class="text-center py-16">
        <span class="loading loading-spinner loading-lg text-primary"></span>
        <p class="mt-4 text-base-content/70">Loading job request...</p>
      </div>

      <!-- Edit Form -->
      <div v-else>
        <!-- Header -->
        <div class="mb-8">
          <div class="flex items-center gap-4 mb-4">
            <button @click="cancelEdit" class="btn btn-ghost btn-sm">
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
          </div>
          <h1 class="text-4xl font-bold mb-2">Edit Job Request</h1>
          <p class="text-base-content/70">Update your project details</p>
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

        <!-- Form Card -->
        <div class="card bg-base-100 shadow-lg">
          <div class="card-body">
            <div class="space-y-6">
              <!-- Title -->
              <div class="form-control w-full">
                <label class="label">
                  <span class="label-text font-medium"
                    >Project Title <span class="text-error">*</span></span
                  >
                </label>
                <input
                  v-model="formData.title"
                  type="text"
                  placeholder="e.g., Custom kitchen cabinets for modern home"
                  class="input input-bordered w-full"
                  maxlength="200"
                />
                <label class="label">
                  <span class="label-text-alt text-base-content/60"
                    >{{ formData.title?.length }}/200 characters</span
                  >
                </label>
              </div>

              <!-- Description -->
              <div class="form-control w-full">
                <label class="label">
                  <span class="label-text font-medium"
                    >Description <span class="text-error">*</span></span
                  >
                </label>
                <textarea
                  v-model="formData.description"
                  class="textarea textarea-bordered h-32 w-full"
                  placeholder="Describe your project in detail. What are you looking for? What's your timeline? Any specific requirements?"
                  maxlength="2000"
                ></textarea>
                <label class="label">
                  <span class="label-text-alt text-base-content/60"
                    >{{ formData.description?.length }}/2000 characters</span
                  >
                </label>
              </div>

              <!-- Location and Zip Code -->
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="form-control">
                  <label class="label">
                    <span class="label-text font-medium">Location (Optional)</span>
                  </label>
                  <input
                    v-model="formData.city"
                    type="text"
                    placeholder="e.g., San Francisco, CA"
                    class="input input-bordered w-full"
                  />
                </div>

                <div class="form-control">
                  <label class="label">
                    <span class="label-text font-medium"
                      >Zip Code <span class="text-error">*</span></span
                    >
                  </label>
                  <input
                    v-model="formData.zipCode"
                    type="text"
                    placeholder="e.g., 94102"
                    class="input input-bordered w-full"
                    maxlength="10"
                  />
                </div>
              </div>

              <!-- Budget -->
              <div class="form-control">
                <label class="label">
                  <span class="label-text font-medium">Budget (Optional)</span>
                </label>
                <div class="join w-full">
                  <span class="join-item btn btn-disabled">$</span>
                  <input
                    v-model.number="formData.budgetMin"
                    type="number"
                    placeholder="5000"
                    class="input input-bordered join-item flex-1"
                    min="0"
                    step="100"
                  />
                </div>
                <label class="label">
                  <span class="label-text-alt text-base-content/60"
                    >This helps carpenters provide accurate quotes</span
                  >
                </label>
              </div>

              <!-- Photos -->
              <div>
                <h3 class="font-semibold mb-2">Reference Images (Optional)</h3>

                <!-- File Upload -->
                <div class="form-control">
                  <label
                    class="label cursor-pointer border-2 border-dashed border-base-300 rounded-lg p-8 hover:border-primary transition-colors"
                  >
                    <div class="text-center w-full">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        class="h-16 w-16 mx-auto text-base-content/30 mb-4"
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
                      <p class="font-medium mb-2">Click to upload or drag and drop</p>
                      <p class="text-sm text-base-content/60">PNG, JPG, WEBP up to 10MB each</p>
                    </div>
                    <input
                      type="file"
                      class="hidden"
                      accept="image/png,image/jpeg,image/webp"
                      multiple
                      @change="handleFileSelect"
                    />
                  </label>
                </div>

                <!-- Image Previews -->
                <div
                  v-if="imagePreviewUrls.length > 0"
                  class="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6"
                >
                  <div v-for="(url, index) in imagePreviewUrls" :key="index" class="relative group">
                    <img
                      :src="url"
                      :alt="`Preview ${index + 1}`"
                      class="w-full h-32 object-cover rounded-lg"
                    />
                    <button
                      @click="removeImage(index)"
                      class="absolute top-2 right-2 btn btn-sm btn-circle btn-error opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="flex justify-between items-center mt-8">
          <button @click="cancelEdit" class="btn btn-ghost">Cancel</button>

          <button
            @click="updateJobRequest"
            class="btn btn-primary"
            :disabled="submitting || !isValid"
          >
            <span v-if="submitting" class="loading loading-spinner loading-sm"></span>
            <span v-else>Save Changes</span>
          </button>
        </div>
      </div>
    </div>
  </DefaultLayout>
</template>
