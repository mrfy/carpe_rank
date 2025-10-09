<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import DefaultLayout from '../../layouts/DefaultLayout.vue';
import { jobRequestApi } from '../../api/jobRequest.api';
import { useAuthStore } from '../../stores/auth.store';
import type { CreateJobRequest } from '@carpenters-ranking/shared';

const router = useRouter();
const authStore = useAuthStore();

const currentStep = ref(1);
const totalSteps = 3;
const submitting = ref(false);
const error = ref<string | null>(null);

// Form data
const formData = ref<CreateJobRequest>({
  title: '',
  description: '',
  city: '',
  zipCode: '',
  budgetMax: undefined,
  budgetMin: undefined,
  images: [],
});

// File upload
const selectedFiles = ref<File[]>([]);
const imagePreviewUrls = ref<string[]>([]);

// Categories for selection
const categories = [
  { id: 'kitchens', name: 'Kitchen Cabinets', icon: '🏠' },
  { id: 'furniture', name: 'Custom Furniture', icon: '🪑' },
  { id: 'stairs', name: 'Stairs & Railings', icon: '🪜' },
  { id: 'outdoor', name: 'Outdoor Structures', icon: '🏡' },
  { id: 'repairs', name: 'Repairs & Restoration', icon: '🔨' },
  { id: 'custom', name: 'Custom Work', icon: '⚒️' },
];

const selectedCategory = ref<string | null>(null);

// Validation
const canProceedStep1 = computed(() => selectedCategory.value !== null);
const canProceedStep2 = computed(() => {
  return (
    formData.value.title.trim().length > 0 &&
    formData.value.description.trim().length > 0 &&
    // formData.value.location.trim().length > 0 &&
    formData.value.zipCode.trim().length >= 5
  );
});

// Step navigation
const nextStep = () => {
  if (currentStep.value === 1 && !canProceedStep1.value) {
    error.value = 'Please select a category';
    return;
  }
  if (currentStep.value === 2 && !canProceedStep2.value) {
    error.value = 'Please fill in all required fields';
    return;
  }
  error.value = null;
  currentStep.value++;
};

const prevStep = () => {
  error.value = null;
  currentStep.value--;
};

// Category selection
const selectCategory = (categoryId: string) => {
  selectedCategory.value = categoryId;
  const category = categories.find(c => c.id === categoryId);
  if (category) {
    formData.value.title = category.name;
  }
};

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
  selectedFiles.value.splice(index, 1);
  imagePreviewUrls.value.splice(index, 1);
};

// Form submission
const submitJobRequest = async () => {
  if (!authStore.isCustomer) {
    error.value = 'Only customers can create job requests';
    return;
  }

  submitting.value = true;
  error.value = null;

  try {
    const response = await jobRequestApi.create(formData.value);
    const jobRequestId = response.data.jobRequest.id;

    // TODO: Upload images if any (requires file upload API integration)
    // For now, we'll skip image upload

    router.push(`/dashboard/job-requests/${jobRequestId}`);
  } catch (err: any) {
    error.value = err.response?.data?.message || 'Failed to create job request';
  } finally {
    submitting.value = false;
  }
};
</script>

<template>
  <DefaultLayout>
    <div class="container mx-auto px-4 py-8 max-w-4xl">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-4xl font-bold mb-2">Post a Job Request</h1>
        <p class="text-base-content/70">Get quotes from local carpenters</p>
      </div>

      <!-- Progress Indicator -->
      <div class="mb-8">
        <div class="flex items-center justify-between relative">
          <div
            v-for="step in totalSteps"
            :key="step"
            class="flex flex-col items-center z-10 flex-1"
          >
            <div
              class="w-12 h-12 rounded-full flex items-center justify-center font-bold transition-colors mb-2"
              :class="
                currentStep >= step ? 'bg-primary text-white' : 'bg-base-300 text-base-content/50'
              "
            >
              {{ step }}
            </div>
            <span
              class="text-sm font-medium hidden sm:block"
              :class="currentStep >= step ? 'text-primary' : 'text-base-content/50'"
            >
              {{ step === 1 ? 'Category' : step === 2 ? 'Details' : 'Photos' }}
            </span>
          </div>

          <!-- Progress Line -->
          <div class="absolute top-6 left-0 right-0 h-1 bg-base-300 -z-0">
            <div
              class="h-full bg-primary transition-all duration-300"
              :style="{ width: `${((currentStep - 1) / (totalSteps - 1)) * 100}%` }"
            ></div>
          </div>
        </div>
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

      <!-- Step Content -->
      <div class="card bg-base-100 shadow-lg">
        <div class="card-body">
          <!-- Step 1: Category Selection -->
          <div v-if="currentStep === 1">
            <h2 class="text-2xl font-bold mb-6">What do you need help with?</h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <button
                v-for="category in categories"
                :key="category.id"
                @click="selectCategory(category.id)"
                class="card bg-base-100 border-2 transition-all hover:shadow-md"
                :class="
                  selectedCategory === category.id
                    ? 'border-primary shadow-md'
                    : 'border-base-300 hover:border-primary/50'
                "
              >
                <div class="card-body items-center text-center p-6">
                  <div class="text-5xl mb-3">{{ category.icon }}</div>
                  <h3 class="font-semibold text-lg">{{ category.name }}</h3>
                </div>
              </button>
            </div>
          </div>

          <!-- Step 2: Project Details -->
          <div v-if="currentStep === 2">
            <h2 class="text-2xl font-bold mb-6">Tell us about your project</h2>
            <div class="space-y-6">
              <!-- Title -->
              <div class="form-control">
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
                    >{{ formData.title.length }}/200 characters</span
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
                    >{{ formData.description.length }}/2000 characters</span
                  >
                </label>
              </div>

              <!-- Location and Zip Code -->
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="form-control">
                  <label class="label">
                    <span class="label-text font-medium"
                      >Location <span class="text-error">*</span></span
                    >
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
                    v-model.number="formData.budgetMax"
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
            </div>
          </div>

          <!-- Step 3: Photos (Optional) -->
          <div v-if="currentStep === 3">
            <h2 class="text-2xl font-bold mb-2">Add photos (Optional)</h2>
            <p class="text-base-content/70 mb-6">Help carpenters understand your project better</p>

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

      <!-- Navigation Buttons -->
      <div class="flex justify-between items-center mt-8">
        <!-- Back Button -->
        <button v-if="currentStep > 1" @click="prevStep" class="btn btn-ghost">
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
              d="M15 19l-7-7 7-7"
            />
          </svg>
          Back
        </button>
        <div v-else></div>

        <!-- Next/Submit Button -->
        <button
          v-if="currentStep < totalSteps"
          @click="nextStep"
          class="btn btn-primary"
          :disabled="currentStep === 1 ? !canProceedStep1 : !canProceedStep2"
        >
          Next
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="h-5 w-5 ml-2"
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
        <button
          v-else
          @click="submitJobRequest"
          class="btn btn-accent text-white"
          :disabled="submitting"
        >
          <span v-if="submitting" class="loading loading-spinner loading-sm"></span>
          <span v-else>Submit Request</span>
        </button>
      </div>
    </div>
  </DefaultLayout>
</template>
