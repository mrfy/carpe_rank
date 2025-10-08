<script setup lang="ts">
import { computed } from 'vue';

interface Props {
  status:
    | 'open'
    | 'in_progress'
    | 'completed'
    | 'cancelled'
    | 'pending'
    | 'accepted'
    | 'declined'
    | 'withdrawn';
  size?: 'sm' | 'md' | 'lg';
}

const props = withDefaults(defineProps<Props>(), {
  size: 'md',
});

const badgeConfig = computed(() => {
  const configs = {
    open: { label: 'Open', class: 'badge-success' },
    in_progress: { label: 'In Progress', class: 'badge-info' },
    completed: { label: 'Completed', class: 'badge-neutral' },
    cancelled: { label: 'Cancelled', class: 'badge-error' },
    pending: { label: 'Pending', class: 'badge-warning' },
    accepted: { label: 'Accepted', class: 'badge-success' },
    declined: { label: 'Declined', class: 'badge-error' },
    withdrawn: { label: 'Withdrawn', class: 'badge-ghost' },
  };
  return configs[props.status] || { label: props.status, class: 'badge-ghost' };
});
</script>

<template>
  <span
    class="badge"
    :class="[badgeConfig.class, { 'badge-sm': size === 'sm', 'badge-lg': size === 'lg' }]"
  >
    {{ badgeConfig.label }}
  </span>
</template>
