<script setup lang="ts">
import { computed } from 'vue';

interface Props {
  rating: number;
  maxRating?: number;
  size?: 'sm' | 'md' | 'lg';
  showNumber?: boolean;
  interactive?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  maxRating: 5,
  size: 'md',
  showNumber: true,
  interactive: false,
});

const emit = defineEmits<{
  update: [rating: number];
}>();

const sizeClasses = computed(() => {
  switch (props.size) {
    case 'sm':
      return 'text-sm';
    case 'lg':
      return 'text-2xl';
    default:
      return 'text-base';
  }
});

const stars = computed(() => {
  const result = [];
  for (let i = 1; i <= props.maxRating; i++) {
    const filled = i <= Math.floor(props.rating);
    const half = !filled && i === Math.ceil(props.rating) && props.rating % 1 >= 0.5;
    result.push({ index: i, filled, half });
  }
  return result;
});

const handleClick = (rating: number) => {
  if (props.interactive) {
    emit('update', rating);
  }
};
</script>

<template>
  <div class="flex items-center gap-2">
    <div class="flex items-center gap-0.5" :class="sizeClasses">
      <button
        v-for="star in stars"
        :key="star.index"
        type="button"
        :class="[
          interactive ? 'cursor-pointer hover:scale-110 transition-transform' : 'cursor-default',
          star.filled ? 'text-warning' : star.half ? 'text-warning/50' : 'text-base-300',
        ]"
        @click="handleClick(star.index)"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          class="w-5 h-5"
          :class="{ 'w-4 h-4': size === 'sm', 'w-6 h-6': size === 'lg' }"
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path
            d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"
          />
        </svg>
      </button>
    </div>
    <span v-if="showNumber" class="text-sm text-base-content/70 font-medium">
      {{ rating.toFixed(1) }}
    </span>
  </div>
</template>
