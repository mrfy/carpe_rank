<script setup lang="ts">
import { computed } from 'vue';
import StatusBadge from './StatusBadge.vue';
import RatingStars from './RatingStars.vue';

interface Offer {
  id: string;
  price: number;
  timeline: string;
  message: string | null;
  status: 'pending' | 'accepted' | 'declined' | 'withdrawn';
  createdAt: string;
  company?: {
    id: string;
    name: string;
    avgRating: number;
    totalReviews: number;
  };
}

interface Props {
  offer: Offer;
  showCompanyInfo?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  showCompanyInfo: true,
});

const emit = defineEmits<{
  accept: [];
  decline: [];
}>();

const displayPrice = computed(() => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(props.offer.price);
});

const formattedDate = computed(() => {
  return new Date(props.offer.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
});
</script>

<template>
  <div class="card bg-base-100 shadow-md border border-base-300">
    <div class="card-body">
      <!-- Header: Company Info and Status -->
      <div class="flex items-start justify-between gap-4">
        <div v-if="showCompanyInfo && offer.company" class="flex-1">
          <RouterLink
            :to="{ name: 'company-profile', params: { id: offer.company.id } }"
            class="font-semibold text-lg hover:text-primary transition-colors"
          >
            {{ offer.company.name }}
          </RouterLink>
          <div class="mt-1">
            <RatingStars
              :rating="offer.company.avgRating"
              :show-number="true"
              size="sm"
            />
            <span class="text-xs text-base-content/60 ml-1">
              ({{ offer.company.totalReviews }} reviews)
            </span>
          </div>
        </div>
        <StatusBadge :status="offer.status" />
      </div>

      <!-- Price and Timeline -->
      <div class="grid grid-cols-2 gap-4 mt-4">
        <div>
          <p class="text-sm text-base-content/60">Price</p>
          <p class="text-2xl font-bold text-primary">{{ displayPrice }}</p>
        </div>
        <div>
          <p class="text-sm text-base-content/60">Timeline</p>
          <p class="text-lg font-semibold">{{ offer.timeline }}</p>
        </div>
      </div>

      <!-- Message -->
      <div v-if="offer.message" class="mt-4">
        <p class="text-sm text-base-content/60 mb-1">Message from company:</p>
        <p class="text-sm text-base-content/80 bg-base-200 p-3 rounded-lg">
          {{ offer.message }}
        </p>
      </div>

      <!-- Date -->
      <div class="text-xs text-base-content/60 mt-4">
        Submitted on {{ formattedDate }}
      </div>

      <!-- Actions -->
      <div v-if="offer.status === 'pending'" class="card-actions justify-end mt-4">
        <slot name="actions">
          <button class="btn btn-outline btn-sm" @click="emit('decline')">
            Decline
          </button>
          <button class="btn btn-success btn-sm" @click="emit('accept')">
            Accept Offer
          </button>
        </slot>
      </div>

      <!-- View Company Profile Link -->
      <div v-if="showCompanyInfo && offer.company" class="mt-2">
        <RouterLink
          :to="{ name: 'company-profile', params: { id: offer.company.id } }"
          class="text-sm text-primary hover:underline"
        >
          View company profile →
        </RouterLink>
      </div>
    </div>
  </div>
</template>
