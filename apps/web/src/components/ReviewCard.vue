<script setup lang="ts">
import { computed } from 'vue';
import RatingStars from './RatingStars.vue';

interface Review {
  id: string;
  rating: number;
  comment: string | null;
  images: string[] | null;
  createdAt: string;
  customer?: {
    id: string;
    firstName: string | null;
    lastName: string | null;
  };
}

interface Props {
  review: Review;
}

const props = defineProps<Props>();

const customerName = computed(() => {
  if (props.review.customer) {
    const { firstName, lastName } = props.review.customer;
    if (firstName && lastName) {
      return `${firstName} ${lastName}`;
    }
    if (firstName) {
      return firstName;
    }
  }
  return 'Anonymous';
});

const customerInitials = computed(() => {
  if (props.review.customer?.firstName) {
    const first = props.review.customer.firstName[0];
    const last = props.review.customer.lastName?.[0] || '';
    return `${first}${last}`.toUpperCase();
  }
  return 'A';
});

const formattedDate = computed(() => {
  return new Date(props.review.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
});
</script>

<template>
  <div class="card bg-base-100 shadow-sm border border-base-300">
    <div class="card-body">
      <!-- Reviewer Info -->
      <div class="flex items-start gap-4">
        <!-- Avatar -->
        <div class="avatar placeholder">
          <div class="bg-primary text-primary-content rounded-full w-12 h-12">
            <span class="text-sm font-semibold">{{ customerInitials }}</span>
          </div>
        </div>

        <div class="flex-1">
          <!-- Name and Date -->
          <div class="flex items-center justify-between mb-2">
            <h4 class="font-semibold">{{ customerName }}</h4>
            <span class="text-sm text-base-content/60">{{ formattedDate }}</span>
          </div>

          <!-- Rating -->
          <RatingStars :rating="review.rating" :show-number="false" size="sm" />

          <!-- Comment -->
          <p v-if="review.comment" class="mt-3 text-base-content/80">
            {{ review.comment }}
          </p>

          <!-- Review Images -->
          <div v-if="review.images && review.images.length > 0" class="flex gap-2 mt-4">
            <img
              v-for="(image, index) in review.images.slice(0, 3)"
              :key="index"
              :src="image"
              alt="Review image"
              class="w-20 h-20 object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity"
            />
            <div
              v-if="review.images.length > 3"
              class="w-20 h-20 bg-base-300 rounded-lg flex items-center justify-center text-sm font-semibold"
            >
              +{{ review.images.length - 3 }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
