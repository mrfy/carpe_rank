<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import DefaultLayout from '../../layouts/DefaultLayout.vue';
import PillBadge from '../../components/PillBadge.vue';
import {
  companyApi,
  type UpdateCompanyProfileData,
  type Specialization,
} from '../../api/company.api';
import { useAuthStore } from '../../stores/auth.store';

const router = useRouter();
const authStore = useAuthStore();

const loading = ref(true);
const saving = ref(false);
const error = ref<string | null>(null);
const successMessage = ref<string | null>(null);

const formData = ref<UpdateCompanyProfileData>({
  name: '',
  description: '',
  phone: '',
  address: '',
  city: '',
  zipCode: '',
});

const allSpecializations = ref<Specialization[]>([]);
const selectedSpecializations = ref<string[]>([]);

const loadCompanyProfile = async () => {
  loading.value = true;
  error.value = null;
  try {
    if (!authStore.user?.company?.id) {
      throw new Error('No company ID found');
    }

    const [companyResponse, specializationsResponse] = await Promise.all([
      companyApi.getById(authStore.user.company.id),
      companyApi.getAllSpecializations(),
    ]);

    const company = companyResponse.data.company;
    formData.value = {
      name: company.name,
      description: company.description || '',
      phone: company.phone || '',
      address: company.address || '',
      city: company.city || '',
      state: company.state || '',
      zipCode: company.zipCode || '',
      yearsOfExperience: company.yearsOfExperience || undefined,
      serviceArea: company.serviceArea || '',
    };

    allSpecializations.value = specializationsResponse.data.specializations;
    selectedSpecializations.value = company.specializations?.map(s => s.id) || [];
  } catch (err: any) {
    error.value = err.response?.data?.message || 'Failed to load profile';
  } finally {
    loading.value = false;
  }
};

const toggleSpecialization = async (specializationId: string) => {
  const isSelected = selectedSpecializations.value.includes(specializationId);

  try {
    if (isSelected) {
      await companyApi.removeSpecialization(specializationId);
      selectedSpecializations.value = selectedSpecializations.value.filter(
        id => id !== specializationId
      );
    } else {
      await companyApi.addSpecialization(specializationId);
      selectedSpecializations.value.push(specializationId);
    }
    successMessage.value = 'Specialization updated successfully';
    setTimeout(() => (successMessage.value = null), 3000);
  } catch (err: any) {
    error.value = err.response?.data?.message || 'Failed to update specialization';
  }
};

const handleSubmit = async () => {
  saving.value = true;
  error.value = null;
  successMessage.value = null;

  try {
    await companyApi.updateProfile(formData.value);
    successMessage.value = 'Profile updated successfully!';
    setTimeout(() => (successMessage.value = null), 3000);
  } catch (err: any) {
    error.value = err.response?.data?.message || 'Failed to update profile';
  } finally {
    saving.value = false;
  }
};

onMounted(() => {
  loadCompanyProfile();
});
</script>

<template>
  <DefaultLayout>
    <div class="container mx-auto px-4 py-8 max-w-4xl">
      <!-- Header -->
      <div class="mb-8">
        <div class="flex items-center gap-4 mb-4">
          <button @click="router.back()" class="btn btn-ghost btn-sm">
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
        <h1 class="text-4xl font-bold mb-2">Edit Company Profile</h1>
        <p class="text-base-content/70">Update your company information</p>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="text-center py-16">
        <span class="loading loading-spinner loading-lg text-primary"></span>
        <p class="mt-4 text-base-content/70">Loading profile...</p>
      </div>

      <!-- Form -->
      <div v-else>
        <!-- Success Message -->
        <div v-if="successMessage" class="alert alert-success mb-6">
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
          <span>{{ successMessage }}</span>
        </div>

        <!-- Error Message -->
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

        <form @submit.prevent="handleSubmit" class="space-y-8">
          <!-- Basic Information -->
          <div class="card bg-base-100 shadow-xl border border-base-200">
            <div class="card-body p-8">
              <h2 class="card-title text-2xl mb-6">Basic Information</h2>

              <div class="space-y-6">
                <!-- Company Name -->
                <div class="form-control w-full">
                  <label class="label">
                    <span class="label-text font-semibold text-base"
                      >Company Name <span class="text-error">*</span></span
                    >
                  </label>
                  <input
                    v-model="formData.name"
                    type="text"
                    placeholder="Acme Carpentry"
                    class="input input-bordered w-full focus:input-primary"
                    required
                  />
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <!-- Phone -->
                  <div class="form-control w-full">
                    <label class="label">
                      <span class="label-text font-semibold text-base">Phone</span>
                    </label>
                    <input
                      v-model="formData.phone"
                      type="tel"
                      placeholder="(555) 123-4567"
                      class="input input-bordered w-full focus:input-primary"
                    />
                  </div>

                  <!-- Zip Code -->
                  <div class="form-control w-full">
                    <label class="label">
                      <span class="label-text font-semibold text-base"
                        >Zip Code <span class="text-error">*</span></span
                      >
                    </label>
                    <input
                      v-model="formData.zipCode"
                      type="text"
                      placeholder="94102"
                      class="input input-bordered w-full focus:input-primary"
                      maxlength="10"
                      required
                    />
                  </div>
                </div>

                <!-- Address -->
                <div class="form-control w-full">
                  <label class="label">
                    <span class="label-text font-semibold text-base"
                      >Address <span class="text-error">*</span></span
                    >
                  </label>
                  <input
                    v-model="formData.address"
                    type="text"
                    placeholder="123 Main Street"
                    class="input input-bordered w-full focus:input-primary"
                    required
                  />
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <!-- City -->
                  <div class="form-control w-full">
                    <label class="label">
                      <span class="label-text font-semibold text-base"
                        >City <span class="text-error">*</span></span
                      >
                    </label>
                    <input
                      v-model="formData.city"
                      type="text"
                      placeholder="San Francisco"
                      class="input input-bordered w-full focus:input-primary"
                      required
                    />
                  </div>

                  <!-- State -->
                  <div class="form-control w-full">
                    <label class="label">
                      <span class="label-text font-semibold text-base">State</span>
                    </label>
                    <input
                      v-model="formData.state"
                      type="text"
                      placeholder="CA"
                      class="input input-bordered w-full focus:input-primary"
                    />
                  </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <!-- Years of Experience -->
                  <div class="form-control w-full">
                    <label class="label">
                      <span class="label-text font-semibold text-base">Years of Experience</span>
                    </label>
                    <input
                      v-model.number="formData.yearsOfExperience"
                      type="number"
                      placeholder="10"
                      min="0"
                      max="100"
                      class="input input-bordered w-full focus:input-primary"
                    />
                  </div>

                  <!-- Service Area -->
                  <div class="form-control w-full">
                    <label class="label">
                      <span class="label-text font-semibold text-base">Service Area</span>
                    </label>
                    <input
                      v-model="formData.serviceArea"
                      type="text"
                      placeholder="San Francisco Bay Area"
                      class="input input-bordered w-full focus:input-primary"
                    />
                  </div>
                </div>

                <div class="divider my-2"></div>

                <!-- Description -->
                <div class="form-control w-full">
                  <label class="label">
                    <span class="label-text font-semibold text-base">Description</span>
                    <span class="label-text-alt text-base-content/60">
                      {{ formData.description?.length || 0 }}/1000
                    </span>
                  </label>
                  <textarea
                    v-model="formData.description"
                    class="textarea textarea-bordered w-full h-36 focus:textarea-primary resize-none"
                    placeholder="Tell customers about your company, experience, and what makes you stand out..."
                    maxlength="1000"
                  ></textarea>
                  <label class="label">
                    <span class="label-text-alt text-base-content/50">
                      Share your expertise, years in business, unique services, and what sets you
                      apart
                    </span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          <!-- Specializations -->
          <div class="card bg-base-100 shadow-xl border border-base-200">
            <div class="card-body p-8">
              <h2 class="card-title text-2xl mb-2">Specializations</h2>
              <p class="text-base-content/70 mb-6">Select the services your company provides</p>

              <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                <button
                  v-for="spec in allSpecializations"
                  :key="spec.id"
                  type="button"
                  @click="toggleSpecialization(spec.id)"
                  class="card bg-base-100 border-2 transition-all hover:shadow-lg cursor-pointer hover:scale-105"
                  :class="
                    selectedSpecializations.includes(spec.id)
                      ? 'border-primary bg-primary/5 shadow-md'
                      : 'border-base-300 hover:border-primary/50'
                  "
                >
                  <div class="card-body items-center text-center p-5">
                    <div class="flex items-center gap-3">
                      <input
                        type="checkbox"
                        :checked="selectedSpecializations.includes(spec.id)"
                        class="checkbox checkbox-primary checkbox-sm"
                        @click.stop
                        readonly
                      />
                      <span class="font-semibold text-base">{{ spec.name }}</span>
                    </div>
                  </div>
                </button>
              </div>

              <div
                v-if="selectedSpecializations.length === 0"
                class="alert alert-warning mt-6 shadow-md"
              >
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
                <span class="font-medium">Please select at least one specialization</span>
              </div>
            </div>
          </div>

          <!-- Actions -->
          <div class="flex flex-col sm:flex-row justify-end gap-3 pt-4">
            <button type="button" @click="router.back()" class="btn btn-ghost btn-lg">
              Cancel
            </button>
            <button
              type="submit"
              class="btn btn-primary btn-lg"
              :disabled="saving || selectedSpecializations.length === 0"
            >
              <span v-if="saving" class="loading loading-spinner loading-sm"></span>
              <span v-else>Save Changes</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </DefaultLayout>
</template>
