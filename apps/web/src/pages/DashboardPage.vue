<script setup lang="ts">
import { useAuthStore } from '../stores/auth.store';
import DefaultLayout from '../layouts/DefaultLayout.vue';

const authStore = useAuthStore();
</script>

<template>
  <DefaultLayout>
    <div class="container mx-auto px-4 py-16">
      <h1 class="text-4xl font-bold mb-8">Dashboard</h1>
      <div class="alert alert-info">
        <span>Welcome, {{ authStore.user?.email }}!</span>
        <span v-if="authStore.isCustomer">You are logged in as a Customer.</span>
        <span v-if="authStore.isCompany">You are logged in as a Company.</span>
      </div>
    </div>
  </DefaultLayout>
</template>
