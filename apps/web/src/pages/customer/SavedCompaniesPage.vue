<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import DefaultLayout from '../../layouts/DefaultLayout.vue';
import CompanyCard from '../../components/CompanyCard.vue';
import { favoriteApi } from '../../api/favorite.api';
import type { CompanyWithSpecializations } from '../../api/company.api';

const router = useRouter();

const loading = ref(true);
const error = ref<string | null>(null);
const savedCompanies = ref<CompanyWithSpecializations[]>([]);

const loadSavedCompanies = async () => {
  loading.value = true;
  error.value = null;
  try {
    const response = await favoriteApi.getAll();
    savedCompanies.value = response.data.data;
  } catch (err: any) {
    error.value = err.response?.data?.message || 'Failed to load saved companies';
  } finally {
    loading.value = false;
  }
};

const handleCompanyClick = (companyId: string) => {
  router.push({ name: 'company-profile', params: { id: companyId } });
};

const handleUnsave = async (companyId: string) => {
  try {
    await favoriteApi.remove(companyId);
    savedCompanies.value = savedCompanies.value.filter(c => c.id !== companyId);
  } catch (err: any) {
    alert(err.response?.data?.message || 'Failed to remove from favorites');
  }
};

onMounted(() => {
  loadSavedCompanies();
});
</script>

<template>
  <DefaultLayout>
    <div class="container mx-auto px-4 py-8 max-w-7xl">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-4xl font-bold mb-2">Saved Companies</h1>
        <p class="text-base-content/70">Companies you've saved for later</p>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="text-center py-16">
        <span class="loading loading-spinner loading-lg text-primary"></span>
        <p class="mt-4 text-base-content/70">Loading saved companies...</p>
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

      <!-- Empty State -->
      <div v-else-if="savedCompanies.length === 0" class="text-center py-16">
        <div class="max-w-md mx-auto">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="h-24 w-24 mx-auto text-base-content/30 mb-6"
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
          <h2 class="text-2xl font-bold mb-2 text-base-content/70">No saved companies yet</h2>
          <p class="text-base-content/60 mb-6">
            Save companies to your favorites by clicking the heart icon on their profile page.
          </p>
          <button @click="router.push({ name: 'companies' })" class="btn btn-primary">
            Browse Companies
          </button>
        </div>
      </div>

      <!-- Saved Companies Grid -->
      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div v-for="company in savedCompanies" :key="company.id" class="relative group">
          <!-- Unsave Button (Overlay) -->
          <button
            @click.stop="handleUnsave(company.id)"
            class="absolute top-4 right-4 z-10 btn btn-circle btn-sm btn-error opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
            title="Remove from saved"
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
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>

          <!-- Company Card -->
          <div @click="handleCompanyClick(company.id)" class="cursor-pointer">
            <CompanyCard :company="company" />
          </div>
        </div>
      </div>

      <!-- Results Count -->
      <div v-if="savedCompanies.length > 0" class="mt-8 text-center text-base-content/60">
        Showing {{ savedCompanies.length }} saved
        {{ savedCompanies.length === 1 ? 'company' : 'companies' }}
      </div>
    </div>
  </DefaultLayout>
</template>
