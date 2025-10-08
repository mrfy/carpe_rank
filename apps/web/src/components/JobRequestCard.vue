<script setup lang="ts">
import { computed } from 'vue';
import StatusBadge from './StatusBadge.vue';

interface JobRequest {
  id: string;
  title: string;
  description: string | null;
  location: string | null;
  zipCode: string | null;
  budget: number | null;
  status: 'open' | 'in_progress' | 'completed' | 'cancelled';
  createdAt: string;
  offerCount?: number;
}

interface Props {
  jobRequest: JobRequest;
  showOfferCount?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  showOfferCount: true,
});

const displayLocation = computed(() => {
  if (props.jobRequest.location && props.jobRequest.zipCode) {
    return `${props.jobRequest.location}, ${props.jobRequest.zipCode}`;
  }
  return props.jobRequest.location || props.jobRequest.zipCode || 'Location not specified';
});

const displayBudget = computed(() => {
  if (props.jobRequest.budget) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(props.jobRequest.budget);
  }
  return 'Budget not specified';
});

const formattedDate = computed(() => {
  return new Date(props.jobRequest.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
});
</script>

<template>
  <div class="card bg-base-100 shadow-md hover:shadow-lg transition-shadow">
    <div class="card-body">
      <!-- Title and Status -->
      <div class="flex items-start justify-between gap-4">
        <h3 class="card-title text-lg flex-1">{{ jobRequest.title }}</h3>
        <StatusBadge :status="jobRequest.status" size="sm" />
      </div>

      <!-- Description -->
      <p v-if="jobRequest.description" class="text-sm text-base-content/70 line-clamp-2">
        {{ jobRequest.description }}
      </p>

      <!-- Meta Information -->
      <div class="flex flex-wrap gap-4 text-sm text-base-content/70 mt-2">
        <!-- Location -->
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
          <span>{{ displayLocation }}</span>
        </div>

        <!-- Budget -->
        <div class="flex items-center gap-1">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="h-4 w-4"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z"
            />
            <path
              fill-rule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.511-1.31c-.563-.649-1.413-1.076-2.354-1.253V5z"
              clip-rule="evenodd"
            />
          </svg>
          <span>{{ displayBudget }}</span>
        </div>

        <!-- Date -->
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
          <span>{{ formattedDate }}</span>
        </div>
      </div>

      <!-- Offer Count -->
      <div v-if="showOfferCount && jobRequest.offerCount !== undefined" class="mt-2">
        <span
          class="text-sm font-medium"
          :class="jobRequest.offerCount > 0 ? 'text-success' : 'text-base-content/60'"
        >
          {{ jobRequest.offerCount }}
          {{ jobRequest.offerCount === 1 ? 'offer' : 'offers' }} received
        </span>
      </div>

      <!-- Actions -->
      <div class="card-actions justify-end mt-4">
        <slot name="actions">
          <RouterLink
            :to="{ name: 'job-request-details', params: { id: jobRequest.id } }"
            class="btn btn-primary btn-sm"
          >
            View Details
          </RouterLink>
        </slot>
      </div>
    </div>
  </div>
</template>
