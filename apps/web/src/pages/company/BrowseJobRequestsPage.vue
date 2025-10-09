<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import DefaultLayout from '../../layouts/DefaultLayout.vue';
import JobRequestCard from '../../components/JobRequestCard.vue';
import { jobRequestApi } from '../../api/jobRequest.api';
import type { JobRequest } from '@carpenters-ranking/shared';

const router = useRouter();

const loading = ref(true);
const jobRequests = ref<JobRequest[]>([]);
const error = ref<string | null>(null);

// Filters
const filters = ref({
  search: '',
  zipCode: '',
  minBudget: null as number | null,
  maxBudget: null as number | null,
  status: 'open',
});

// Pagination
const pagination = ref({
  page: 1,
  limit: 12,
  total: 0,
  totalPages: 0,
});

const loadJobRequests = async () => {
  loading.value = true;
  error.value = null;
  try {
    const params: any = {
      ...filters.value,
      page: pagination.value.page,
      limit: pagination.value.limit,
    };

    const response = await jobRequestApi.getAll(params);
    jobRequests.value = response.data.data;
    Object.assign(pagination.value, response.data.pagination);
  } catch (err: any) {
    error.value = err.response?.data?.message || 'Failed to load job requests';
  } finally {
    loading.value = false;
  }
};

const handleSearch = () => {
  pagination.value.page = 1;
  loadJobRequests();
};

const handlePageChange = (page: number) => {
  pagination.value.page = page;
  loadJobRequests();
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

const clearFilters = () => {
  filters.value = {
    search: '',
    zipCode: '',
    minBudget: null,
    maxBudget: null,
    status: 'open',
  };
  pagination.value.page = 1;
  loadJobRequests();
};

const hasActiveFilters = computed(() => {
  return (
    filters.value.search !== '' ||
    filters.value.zipCode !== '' ||
    filters.value.minBudget !== null ||
    filters.value.maxBudget !== null
  );
});

onMounted(() => {
  loadJobRequests();
});
</script>

<template>
  <DefaultLayout>
    <div class="container mx-auto px-4 py-8">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-4xl font-bold mb-2">Browse Job Requests</h1>
        <p class="text-base-content/70">Find opportunities and submit offers</p>
      </div>

      <!-- Search and Filters -->
      <div class="card bg-base-100 shadow mb-6">
        <div class="card-body">
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <!-- Search -->
            <div class="form-control">
              <label class="label">
                <span class="label-text">Search</span>
              </label>
              <input
                v-model="filters.search"
                type="text"
                placeholder="Search by title or description..."
                class="input input-bordered"
                @keyup.enter="handleSearch"
              />
            </div>

            <!-- Zip Code -->
            <div class="form-control">
              <label class="label">
                <span class="label-text">Zip Code</span>
              </label>
              <input
                v-model="filters.zipCode"
                type="text"
                placeholder="e.g., 94102"
                class="input input-bordered"
                maxlength="10"
                @keyup.enter="handleSearch"
              />
            </div>

            <!-- Min Budget -->
            <div class="form-control">
              <label class="label">
                <span class="label-text">Min Budget</span>
              </label>
              <label class="input-group">
                <span>$</span>
                <input
                  v-model.number="filters.minBudget"
                  type="number"
                  placeholder="1000"
                  class="input input-bordered w-full"
                  min="0"
                  step="100"
                />
              </label>
            </div>

            <!-- Max Budget -->
            <div class="form-control">
              <label class="label">
                <span class="label-text">Max Budget</span>
              </label>
              <label class="input-group">
                <span>$</span>
                <input
                  v-model.number="filters.maxBudget"
                  type="number"
                  placeholder="10000"
                  class="input input-bordered w-full"
                  min="0"
                  step="100"
                />
              </label>
            </div>
          </div>

          <!-- Action Buttons -->
          <div class="flex justify-between items-center mt-4">
            <button v-if="hasActiveFilters" @click="clearFilters" class="btn btn-ghost btn-sm">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                class="h-4 w-4 mr-1"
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
              Clear Filters
            </button>
            <div v-else></div>

            <button @click="handleSearch" class="btn btn-primary">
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
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              Search
            </button>
          </div>
        </div>
      </div>

      <!-- Results Header -->
      <div class="flex justify-between items-center mb-6">
        <p class="text-base-content/70">
          <span v-if="loading">Searching...</span>
          <span v-else-if="jobRequests.length > 0">
            Showing {{ (pagination.page - 1) * pagination.limit + 1 }}-{{
              Math.min(pagination.page * pagination.limit, pagination.total)
            }}
            of {{ pagination.total }} job requests
          </span>
          <span v-else>No job requests found</span>
        </p>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div v-for="n in 6" :key="n" class="card bg-base-100 shadow">
          <div class="card-body">
            <div class="animate-pulse space-y-4">
              <div class="h-4 bg-base-300 rounded w-3/4"></div>
              <div class="h-4 bg-base-300 rounded"></div>
              <div class="h-4 bg-base-300 rounded w-5/6"></div>
            </div>
          </div>
        </div>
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
      <div v-else-if="jobRequests.length === 0" class="card bg-base-100 shadow">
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
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <h3 class="text-xl font-semibold mt-4">No job requests found</h3>
          <p class="text-base-content/70 mt-2">Try adjusting your filters or check back later</p>
          <button v-if="hasActiveFilters" @click="clearFilters" class="btn btn-primary mt-4">
            Clear Filters
          </button>
        </div>
      </div>

      <!-- Job Requests Grid -->
      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <JobRequestCard
          v-for="jobRequest in jobRequests"
          :key="jobRequest.id"
          :job-request="jobRequest"
        >
          <template #actions>
            <button
              @click="router.push(`/dashboard/company/job-requests/${jobRequest.id}`)"
              class="btn btn-primary btn-sm btn-block"
            >
              View & Submit Offer
            </button>
          </template>
        </JobRequestCard>
      </div>

      <!-- Pagination -->
      <div v-if="pagination.totalPages > 1" class="flex justify-center mt-8">
        <div class="btn-group">
          <button
            @click="handlePageChange(pagination.page - 1)"
            class="btn"
            :disabled="pagination.page === 1"
          >
            «
          </button>
          <button
            v-for="page in Math.min(pagination.totalPages, 5)"
            :key="page"
            @click="handlePageChange(page)"
            class="btn"
            :class="{ 'btn-active': pagination.page === page }"
          >
            {{ page }}
          </button>
          <button
            @click="handlePageChange(pagination.page + 1)"
            class="btn"
            :disabled="pagination.page === pagination.totalPages"
          >
            »
          </button>
        </div>
      </div>
    </div>
  </DefaultLayout>
</template>
