<script setup lang="ts">
interface Props {
  variant?: 'primary' | 'secondary' | 'accent' | 'neutral' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  removable?: boolean;
}

withDefaults(defineProps<Props>(), {
  variant: 'primary',
  size: 'md',
  removable: false,
});

const emit = defineEmits<{
  remove: [];
}>();
</script>

<template>
  <span
    class="badge inline-flex items-center gap-1"
    :class="[`badge-${variant}`, { 'badge-sm': size === 'sm', 'badge-lg': size === 'lg' }]"
  >
    <slot />
    <button
      v-if="removable"
      type="button"
      class="hover:text-error transition-colors"
      @click="emit('remove')"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        class="h-3 w-3"
        viewBox="0 0 20 20"
        fill="currentColor"
      >
        <path
          fill-rule="evenodd"
          d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
          clip-rule="evenodd"
        />
      </svg>
    </button>
  </span>
</template>
