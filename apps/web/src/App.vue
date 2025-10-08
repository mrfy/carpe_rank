<script setup lang="ts">
import { RouterView } from 'vue-router';
</script>

<template>
  <div id="app" data-theme="carpenters" class="min-h-screen bg-base-100">
    <RouterView />
  </div>
</template>

<style>
#app {
  font-family:
    -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans',
    'Helvetica Neue', sans-serif;
}
</style>
