<script setup lang="ts">
import { ref, reactive, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import DefaultLayout from '../../layouts/DefaultLayout.vue';
import CompanyCard from '../../components/CompanyCard.vue';
import { companyApi, type Specialization } from '../../api/company.api';
import type { CompanyResponse } from '@carpenters-ranking/shared';

const route = useRoute();
const router = useRouter();

const companies = ref<CompanyResponse[]>([]);
const specializations = ref<Specialization[]>([]);
const loading = ref(false);
const error = ref<string | null>(null);

const pagination = reactive({
  page: 1,
  limit: 12,
  total: 0,
  totalPages: 0,
});

const filters = reactive({
  search: (route.query.search as string) || '',
  specialization: (route.query.specialization as string) || '',
  zipCode: (route.query.zipCode as string) || '',
  rating: route.query.rating ? Number(route.query.rating) : undefined,
});

const sortBy = ref<'best_match' | 'highest_rated' | 'most_reviews'>('best_match');

// Load specializations
const loadSpecializations = async () => {
  try {
    const response = await companyApi.getAllSpecializations();
    specializations.value = response.data.specializations;
  } catch (err: any) {
    console.error('Failed to load specializations:', err);
  }
};

// Load companies
const loadCompanies = async () => {
  loading.value = true;
  error.value = null;

  try {
    const params = {
      ...filters,
      page: pagination.page,
      limit: pagination.limit,
      sort: sortBy.value,
    };

    const response = await companyApi.search(params);
    companies.value = response.data.data;
    Object.assign(pagination, response.data.pagination);
  } catch (err: any) {
    error.value = err.response?.data?.message || 'Failed to load companies';
    companies.value = [];
  } finally {
    loading.value = false;
  }
};

// Apply filters
const applyFilters = () => {
  pagination.page = 1;
  router.push({ query: { ...filters } });
  loadCompanies();
};

// Reset filters
const resetFilters = () => {
  filters.search = '';
  filters.specialization = '';
  filters.zipCode = '';
  filters.rating = undefined;
  pagination.page = 1;
  router.push({ query: {} });
  loadCompanies();
};

// Pagination
const goToPage = (page: number) => {
  pagination.page = page;
  loadCompanies();
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

// Watch route query changes
watch(
  () => route.query,
  newQuery => {
    if (newQuery.search !== filters.search || newQuery.zipCode !== filters.zipCode) {
      filters.search = (newQuery.search as string) || '';
      filters.zipCode = (newQuery.zipCode as string) || '';
      loadCompanies();
    }
  }
);

onMounted(() => {
  loadSpecializations();
  loadCompanies();
});
</script>

<template>
  <DefaultLayout>
    <div class="container mx-auto px-4 py-8">
      <!-- Page Header -->
      <div class="mb-8">
        <h1 class="text-4xl font-bold mb-2">Find Carpenters</h1>
        <p class="text-base-content/70">Browse and compare carpentry companies in your area</p>
      </div>

      <!-- Search & Filters -->
      <div class="card bg-base-100 shadow-md mb-8">
        <div class="card-body">
          <h2 class="card-title mb-4">Search & Filter</h2>

          <div class="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            <!-- Search -->
            <div class="form-control">
              <label class="label">
                <span class="label-text">Search</span>
              </label>
              <input
                v-model="filters.search"
                type="text"
                placeholder="Company name..."
                class="input input-bordered"
                @keyup.enter="applyFilters"
              />
            </div>

            <!-- Specialization -->
            <div class="form-control">
              <label class="label">
                <span class="label-text">Specialization</span>
              </label>
              <select v-model="filters.specialization" class="select select-bordered">
                <option value="">All Specializations</option>
                <option v-for="spec in specializations" :key="spec.id" :value="spec.name">
                  {{ spec.name }}
                </option>
              </select>
            </div>

            <!-- Zip Code -->
            <div class="form-control">
              <label class="label">
                <span class="label-text">Zip Code</span>
              </label>
              <input
                v-model="filters.zipCode"
                type="text"
                placeholder="Enter zip code"
                class="input input-bordered"
                @keyup.enter="applyFilters"
              />
            </div>

            <!-- Minimum Rating -->
            <div class="form-control">
              <label class="label">
                <span class="label-text">Minimum Rating</span>
              </label>
              <select v-model="filters.rating" class="select select-bordered">
                <option :value="undefined">Any Rating</option>
                <option :value="4">4+ Stars</option>
                <option :value="3">3+ Stars</option>
                <option :value="2">2+ Stars</option>
              </select>
            </div>
          </div>

          <!-- Action Buttons -->
          <div class="flex gap-2 mt-4">
            <button class="btn btn-primary" @click="applyFilters">Apply Filters</button>
            <button class="btn btn-outline" @click="resetFilters">Reset</button>
          </div>
        </div>
      </div>

      <!-- Results Header -->
      <div class="flex items-center justify-between mb-6">
        <div class="text-lg font-semibold">
          {{ pagination.total }} {{ pagination.total === 1 ? 'company' : 'companies' }} found
        </div>
        <div class="form-control">
          <select v-model="sortBy" class="select select-bordered select-sm">
            <option value="best_match">Best Match</option>
            <option value="highest_rated">Highest Rated</option>
            <option value="most_reviews">Most Reviews</option>
          </select>
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="flex justify-center py-12">
        <span class="loading loading-spinner loading-lg text-primary"></span>
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="alert alert-error">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          class="stroke-current shrink-0 h-6 w-6"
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
      <div v-else-if="companies.length === 0" class="text-center py-12">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          class="h-16 w-16 mx-auto text-base-300 mb-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        <p class="text-xl text-base-content/70 mb-4">No companies found</p>
        <p class="text-base-content/60">Try adjusting your filters or search criteria</p>
      </div>

      <!-- Results Grid -->
      <div v-else class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        <CompanyCard v-for="company in companies" :key="company.id" :company="company" />
      </div>

      <!-- Pagination -->
      <div v-if="pagination.totalPages > 1" class="flex justify-center mt-8">
        <div class="join">
          <button
            class="join-item btn"
            :disabled="pagination.page === 1"
            @click="goToPage(pagination.page - 1)"
          >
            «
          </button>
          <button
            v-for="page in pagination.totalPages"
            :key="page"
            class="join-item btn"
            :class="{ 'btn-active': page === pagination.page }"
            @click="goToPage(page)"
          >
            {{ page }}
          </button>
          <button
            class="join-item btn"
            :disabled="pagination.page === pagination.totalPages"
            @click="goToPage(pagination.page + 1)"
          >
            »
          </button>
        </div>
      </div>
    </div>
  </DefaultLayout>
</template>
