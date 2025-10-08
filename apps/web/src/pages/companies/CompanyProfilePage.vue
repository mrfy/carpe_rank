<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import DefaultLayout from '../../layouts/DefaultLayout.vue';
import RatingStars from '../../components/RatingStars.vue';
import PillBadge from '../../components/PillBadge.vue';
import ProjectCard from '../../components/ProjectCard.vue';
import ReviewCard from '../../components/ReviewCard.vue';
import { companyApi } from '../../api/company.api';
import { projectApi } from '../../api/project.api';
import { reviewApi } from '../../api/review.api';
import { favoriteApi } from '../../api/favorite.api';
import type { CompanyWithSpecializations, CompanyStats } from '../../api/company.api';
import type { Project } from '../../api/project.api';
import type { Review, ReviewStats } from '../../api/review.api';
import { useAuthStore } from '../../stores/auth.store';
import { useRouter } from 'vue-router';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const companyId = computed(() => route.params.id as string);

const loading = ref(true);
const error = ref<string | null>(null);
const activeTab = ref<'overview' | 'projects' | 'reviews'>('overview');

const company = ref<CompanyWithSpecializations | null>(null);
const stats = ref<CompanyStats | null>(null);
const projects = ref<Project[]>([]);
const reviews = ref<Review[]>([]);
const reviewStats = ref<ReviewStats | null>(null);

const loadingProjects = ref(false);
const loadingReviews = ref(false);

// Review sorting
const reviewSort = ref<'recent' | 'highest_rated' | 'lowest_rated'>('recent');

// Favorites
const isFavorited = ref(false);
const favoriteSaving = ref(false);

const checkFavoriteStatus = async () => {
  if (!authStore.isAuthenticated || authStore.user?.role !== 'customer') {
    return;
  }
  try {
    const response = await favoriteApi.check(companyId.value);
    isFavorited.value = response.data.isFavorited;
  } catch (err: any) {
    console.error('Failed to check favorite status:', err);
  }
};

const toggleFavorite = async () => {
  if (!authStore.isAuthenticated) {
    router.push({ name: 'login', query: { redirect: route.fullPath } });
    return;
  }
  if (authStore.user?.role !== 'customer') {
    alert('Only customers can save companies');
    return;
  }

  favoriteSaving.value = true;
  try {
    if (isFavorited.value) {
      await favoriteApi.remove(companyId.value);
      isFavorited.value = false;
    } else {
      await favoriteApi.add(companyId.value);
      isFavorited.value = true;
    }
  } catch (err: any) {
    alert(err.response?.data?.message || 'Failed to update favorite');
  } finally {
    favoriteSaving.value = false;
  }
};

const loadCompany = async () => {
  loading.value = true;
  error.value = null;
  try {
    const [companyResponse, statsResponse] = await Promise.all([
      companyApi.getById(companyId.value),
      companyApi.getStats(companyId.value),
    ]);
    company.value = companyResponse.data.company;
    stats.value = statsResponse.data.stats;
  } catch (err: any) {
    error.value = err.response?.data?.message || 'Failed to load company';
  } finally {
    loading.value = false;
  }
};

const loadProjects = async () => {
  if (projects.value.length > 0) return; // Already loaded
  loadingProjects.value = true;
  try {
    const response = await projectApi.getByCompanyId(companyId.value);
    projects.value = response.data.projects;
  } catch (err: any) {
    console.error('Failed to load projects:', err);
  } finally {
    loadingProjects.value = false;
  }
};

const loadReviews = async (forceReload = false) => {
  if (reviews.value.length > 0 && !forceReload) return; // Already loaded
  loadingReviews.value = true;
  try {
    const [reviewsResponse, statsResponse] = await Promise.all([
      reviewApi.getByCompanyId(companyId.value, { sort: reviewSort.value }),
      reviewApi.getStats(companyId.value),
    ]);
    reviews.value = reviewsResponse.data.data;
    reviewStats.value = statsResponse.data.data;
  } catch (err: any) {
    console.error('Failed to load reviews:', err);
  } finally {
    loadingReviews.value = false;
  }
};

const handleReviewSortChange = () => {
  loadReviews(true); // Force reload with new sort
};

const handleWriteReview = () => {
  if (!authStore.isAuthenticated) {
    router.push({ name: 'login', query: { redirect: route.fullPath } });
    return;
  }
  if (authStore.user?.role !== 'customer') {
    alert('Only customers can write reviews');
    return;
  }
  router.push({
    name: 'create-review',
    query: { companyId: companyId.value },
  });
};

const handleTabChange = (tab: 'overview' | 'projects' | 'reviews') => {
  activeTab.value = tab;
  if (tab === 'projects') {
    loadProjects();
  } else if (tab === 'reviews') {
    loadReviews();
  }
};

const selectedProject = ref<Project | null>(null);

const openProjectModal = (project: Project) => {
  selectedProject.value = project;
  (document.getElementById('project_modal') as HTMLDialogElement)?.showModal();
};

const closeProjectModal = () => {
  selectedProject.value = null;
  (document.getElementById('project_modal') as HTMLDialogElement)?.close();
};

onMounted(() => {
  loadCompany();
  checkFavoriteStatus();
});
</script>

<template>
  <DefaultLayout>
    <!-- Loading State -->
    <div v-if="loading" class="container mx-auto px-4 py-16 text-center">
      <span class="loading loading-spinner loading-lg text-primary"></span>
      <p class="mt-4 text-base-content/70">Loading company...</p>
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

    <!-- Company Profile -->
    <div v-else-if="company">
      <!-- Hero Header -->
      <div class="bg-gradient-to-br from-primary to-primary/80 text-white">
        <div class="container mx-auto px-4 py-12">
          <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <!-- Company Info -->
            <div class="flex-1">
              <h1 class="text-4xl font-bold mb-2">{{ company.name }}</h1>
              <div class="flex items-center gap-2 mb-4">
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
                <span>{{ company.city }}, {{ company.state }} {{ company.zipCode }}</span>
              </div>

              <!-- Rating -->
              <div class="flex items-center gap-3 mb-4">
                <RatingStars
                  :rating="Number(company.avgRating) || 0"
                  :show-number="true"
                  size="lg"
                  class="text-white"
                />
                <span class="text-white/90">({{ company.totalReviews }} reviews)</span>
              </div>

              <!-- Specializations -->
              <div class="flex flex-wrap gap-2">
                <PillBadge
                  v-for="spec in company.specializations"
                  :key="spec.id"
                  variant="ghost"
                  class="bg-white/20 text-white border-white/30"
                >
                  {{ spec.name }}
                </PillBadge>
              </div>
            </div>

            <!-- Action Buttons -->
            <div class="flex flex-col gap-3">
              <button class="btn btn-accent btn-lg text-white">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  class="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
                Request Quote
              </button>

              <!-- Save/Unsave Button (Customers Only) -->
              <button
                v-if="authStore.user?.role === 'customer'"
                @click="toggleFavorite"
                :disabled="favoriteSaving"
                class="btn btn-outline btn-lg text-white border-white/50 hover:bg-white"
                :class="isFavorited ? 'hover:text-error' : 'hover:text-primary'"
              >
                <span v-if="favoriteSaving" class="loading loading-spinner loading-sm"></span>
                <svg
                  v-else
                  xmlns="http://www.w3.org/2000/svg"
                  class="h-6 w-6"
                  :fill="isFavorited ? 'currentColor' : 'none'"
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
                {{ isFavorited ? 'Saved' : 'Save' }}
              </button>

              <button
                @click="handleWriteReview"
                class="btn btn-outline btn-lg text-white border-white/50 hover:bg-white hover:text-primary"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  class="h-6 w-6"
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
                Write a Review
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Tabs Navigation -->
      <div class="border-b border-base-200 bg-base-100 sticky top-16 z-10">
        <div class="container mx-auto px-4">
          <div class="flex gap-8">
            <button
              @click="handleTabChange('overview')"
              class="py-4 px-2 font-medium border-b-2 transition-colors"
              :class="
                activeTab === 'overview'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-base-content/70 hover:text-base-content'
              "
            >
              Overview
            </button>
            <button
              @click="handleTabChange('projects')"
              class="py-4 px-2 font-medium border-b-2 transition-colors"
              :class="
                activeTab === 'projects'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-base-content/70 hover:text-base-content'
              "
            >
              Projects ({{ stats?.projectsCount || 0 }})
            </button>
            <button
              @click="handleTabChange('reviews')"
              class="py-4 px-2 font-medium border-b-2 transition-colors"
              :class="
                activeTab === 'reviews'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-base-content/70 hover:text-base-content'
              "
            >
              Reviews ({{ company.totalReviews }})
            </button>
          </div>
        </div>
      </div>

      <!-- Tab Content -->
      <div class="container mx-auto px-4 py-8">
        <!-- Overview Tab -->
        <div v-if="activeTab === 'overview'" class="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <!-- Main Content -->
          <div class="lg:col-span-2 space-y-6">
            <!-- About -->
            <div class="card bg-base-100 shadow">
              <div class="card-body">
                <h2 class="card-title text-2xl">About</h2>
                <p class="text-base-content/80 whitespace-pre-line">
                  {{ company.description || 'No description provided.' }}
                </p>
              </div>
            </div>

            <!-- Contact Information -->
            <div class="card bg-base-100 shadow">
              <div class="card-body">
                <h2 class="card-title text-2xl mb-4">Contact Information</h2>
                <div class="space-y-3">
                  <div class="flex items-center gap-3" v-if="company.phone">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      class="h-5 w-5 text-primary"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                      />
                    </svg>
                    <a :href="`tel:${company.phone}`" class="link link-primary">{{
                      company.phone
                    }}</a>
                  </div>
                  <div class="flex items-center gap-3">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      class="h-5 w-5 text-primary"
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
                    <span
                      >{{ company.address }}, {{ company.city }}, {{ company.state }}
                      {{ company.zipCode }}</span
                    >
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Sidebar -->
          <div class="space-y-6">
            <!-- Quick Stats -->
            <div class="card bg-base-100 shadow">
              <div class="card-body">
                <h3 class="card-title text-lg mb-4">Quick Stats</h3>
                <div class="space-y-4">
                  <div>
                    <p class="text-sm text-base-content/70">Average Rating</p>
                    <div class="flex items-center gap-2 mt-1">
                      <RatingStars :rating="Number(company.avgRating) || 0" size="sm" />
                      <span class="font-semibold">{{
                        Number(company.avgRating).toFixed(1) || 'N/A'
                      }}</span>
                    </div>
                  </div>
                  <div class="divider my-2"></div>
                  <div>
                    <p class="text-sm text-base-content/70">Total Reviews</p>
                    <p class="text-2xl font-bold mt-1">{{ company.totalReviews }}</p>
                  </div>
                  <div class="divider my-2"></div>
                  <div>
                    <p class="text-sm text-base-content/70">Projects Completed</p>
                    <p class="text-2xl font-bold mt-1">{{ stats?.projectsCount || 0 }}</p>
                  </div>
                  <template v-if="company.yearsOfExperience">
                    <div class="divider my-2"></div>
                    <div>
                      <p class="text-sm text-base-content/70">Years of Experience</p>
                      <p class="text-2xl font-bold mt-1">{{ company.yearsOfExperience }}</p>
                    </div>
                  </template>
                  <template v-if="company.serviceArea">
                    <div class="divider my-2"></div>
                    <div>
                      <p class="text-sm text-base-content/70">Service Area</p>
                      <p class="text-base mt-1">{{ company.serviceArea }}</p>
                    </div>
                  </template>
                </div>
              </div>
            </div>

            <!-- Specializations -->
            <div class="card bg-base-100 shadow">
              <div class="card-body">
                <h3 class="card-title text-lg mb-4">Specializations</h3>
                <div class="flex flex-wrap gap-2">
                  <PillBadge
                    v-for="spec in company.specializations"
                    :key="spec.id"
                    variant="primary"
                  >
                    {{ spec.name }}
                  </PillBadge>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Projects Tab -->
        <div v-if="activeTab === 'projects'">
          <!-- Loading -->
          <div v-if="loadingProjects" class="text-center py-16">
            <span class="loading loading-spinner loading-lg text-primary"></span>
            <p class="mt-4 text-base-content/70">Loading projects...</p>
          </div>

          <!-- Empty State -->
          <div v-else-if="projects.length === 0" class="text-center py-16">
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
                d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
              />
            </svg>
            <h3 class="text-xl font-semibold mt-4">No projects yet</h3>
            <p class="text-base-content/70 mt-2">
              This company hasn't added any projects to their portfolio.
            </p>
          </div>

          <!-- Projects Grid -->
          <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <ProjectCard
              v-for="project in projects"
              :key="project.id"
              :project="project"
              @click="openProjectModal(project)"
            />
          </div>
        </div>

        <!-- Reviews Tab -->
        <div v-if="activeTab === 'reviews'">
          <!-- Loading -->
          <div v-if="loadingReviews" class="text-center py-16">
            <span class="loading loading-spinner loading-lg text-primary"></span>
            <p class="mt-4 text-base-content/70">Loading reviews...</p>
          </div>

          <!-- Reviews Content -->
          <div v-else class="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <!-- Reviews List -->
            <div class="lg:col-span-2 space-y-4">
              <!-- Sort Dropdown -->
              <div v-if="reviews.length > 0" class="flex justify-end mb-4">
                <select
                  v-model="reviewSort"
                  @change="handleReviewSortChange"
                  class="select select-bordered select-sm"
                >
                  <option value="recent">Most Recent</option>
                  <option value="highest_rated">Highest Rated</option>
                  <option value="lowest_rated">Lowest Rated</option>
                </select>
              </div>

              <!-- Empty State -->
              <div v-if="reviews.length === 0" class="text-center py-16">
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
                    d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
                  />
                </svg>
                <h3 class="text-xl font-semibold mt-4">No reviews yet</h3>
                <p class="text-base-content/70 mt-2">Be the first to review this company!</p>
              </div>

              <!-- Reviews -->
              <ReviewCard v-for="review in reviews" :key="review.id" :review="review" />
            </div>

            <!-- Rating Breakdown Sidebar -->
            <div v-if="reviewStats && reviews.length > 0" class="space-y-6">
              <div class="card bg-base-100 shadow">
                <div class="card-body">
                  <h3 class="card-title text-lg mb-4">Rating Breakdown</h3>

                  <!-- Average Rating -->
                  <div class="text-center mb-6">
                    <div class="text-5xl font-bold text-primary">
                      {{ Number(reviewStats.avgRating).toFixed(1) }}
                    </div>
                    <RatingStars
                      :rating="Number(reviewStats.avgRating)"
                      size="lg"
                      class="justify-center my-2"
                    />
                    <p class="text-base-content/70">
                      Based on {{ reviewStats.totalReviews }} reviews
                    </p>
                  </div>

                  <!-- Rating Distribution -->
                  <div class="space-y-2">
                    <div
                      v-for="star in [5, 4, 3, 2, 1]"
                      :key="star"
                      class="flex items-center gap-2"
                    >
                      <span class="text-sm w-8">{{ star }}★</span>
                      <div class="flex-1 bg-base-200 rounded-full h-3 overflow-hidden">
                        <div
                          class="bg-primary h-full rounded-full transition-all"
                          :style="{
                            width: `${reviewStats.totalReviews > 0 ? (reviewStats.ratingDistribution[star] / reviewStats.totalReviews) * 100 : 0}%`,
                          }"
                        ></div>
                      </div>
                      <span class="text-sm w-8 text-right text-base-content/70">{{
                        reviewStats.ratingDistribution[star]
                      }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Project Modal -->
    <dialog id="project_modal" class="modal">
      <div class="modal-box max-w-4xl">
        <form method="dialog">
          <button class="btn btn-sm btn-circle btn-ghost absolute right-2 top-2">✕</button>
        </form>

        <div v-if="selectedProject">
          <h3 class="font-bold text-2xl mb-4">{{ selectedProject.title }}</h3>

          <!-- Images -->
          <div v-if="selectedProject.images.length > 0" class="mb-6">
            <img
              :src="selectedProject.images[0]"
              :alt="selectedProject.title"
              class="w-full h-96 object-cover rounded-lg"
            />
            <div v-if="selectedProject.images.length > 1" class="grid grid-cols-4 gap-2 mt-2">
              <img
                v-for="(image, index) in selectedProject.images.slice(1, 5)"
                :key="index"
                :src="image"
                :alt="`${selectedProject.title} ${index + 2}`"
                class="w-full h-24 object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity"
              />
            </div>
          </div>

          <!-- Description -->
          <div class="prose max-w-none">
            <p class="text-base-content/80 whitespace-pre-line">
              {{ selectedProject.description }}
            </p>
          </div>

          <!-- Date -->
          <div class="mt-6 text-sm text-base-content/70">
            Completed on {{ new Date(selectedProject.createdAt).toLocaleDateString() }}
          </div>
        </div>
      </div>
      <form method="dialog" class="modal-backdrop">
        <button>close</button>
      </form>
    </dialog>
  </DefaultLayout>
</template>
