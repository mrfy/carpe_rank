<script setup lang="ts">
import { computed } from 'vue';
import RatingStars from './RatingStars.vue';
import PillBadge from './PillBadge.vue';

interface Company {
  id: string;
  name: string;
  description: string | null;
  location: string | null;
  phone: string | null;
  avgRating: number;
  totalReviews: number;
  specializations?: Array<{ id: string; name: string }>;
}

interface Props {
  company: Company;
}

const props = defineProps<Props>();

const displayLocation = computed(() => props.company.location || 'Location not specified');
</script>

<template>
  <RouterLink
    :to="{ name: 'company-profile', params: { id: company.id } }"
    class="card bg-base-100 shadow-md hover:shadow-xl transition-shadow cursor-pointer"
  >
    <div class="card-body">
      <!-- Company Name -->
      <h3 class="card-title text-lg">{{ company.name }}</h3>

      <!-- Location -->
      <div class="flex items-center gap-2 text-sm text-base-content/70">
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
        <span>{{ displayLocation }}</span>
      </div>

      <!-- Rating -->
      <div class="flex items-center gap-2">
        <RatingStars :rating="company.avgRating" :show-number="true" size="sm" />
        <span class="text-xs text-base-content/60">({{ company.totalReviews }} reviews)</span>
      </div>

      <!-- Description -->
      <p v-if="company.description" class="text-sm text-base-content/70 line-clamp-2">
        {{ company.description }}
      </p>

      <!-- Specializations -->
      <div
        v-if="company.specializations && company.specializations.length > 0"
        class="flex flex-wrap gap-1 mt-2"
      >
        <PillBadge
          v-for="spec in company.specializations.slice(0, 3)"
          :key="spec.id"
          variant="ghost"
          size="sm"
        >
          {{ spec.name }}
        </PillBadge>
        <PillBadge v-if="company.specializations.length > 3" variant="ghost" size="sm">
          +{{ company.specializations.length - 3 }}
        </PillBadge>
      </div>

      <!-- Action -->
      <div class="card-actions justify-end mt-4">
        <button class="btn btn-primary btn-sm">View Profile</button>
      </div>
    </div>
  </RouterLink>
</template>
