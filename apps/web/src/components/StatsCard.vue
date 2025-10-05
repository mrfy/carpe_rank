<script setup lang="ts">
interface Props {
  title: string;
  value: string | number;
  icon?: string;
  trend?: {
    value: number;
    label: string;
  };
}

defineProps<Props>();
</script>

<template>
  <div class="stats shadow bg-base-100">
    <div class="stat">
      <div v-if="icon" class="stat-figure text-primary">
        <div class="text-4xl">{{ icon }}</div>
      </div>
      <div class="stat-title">{{ title }}</div>
      <div class="stat-value text-primary">{{ value }}</div>
      <div v-if="trend" class="stat-desc" :class="trend.value >= 0 ? 'text-success' : 'text-error'">
        {{ trend.value >= 0 ? '↗︎' : '↘︎' }} {{ Math.abs(trend.value) }}% {{ trend.label }}
      </div>
    </div>
  </div>
</template>
