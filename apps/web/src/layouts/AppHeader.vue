<script setup lang="ts">
import { computed } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth.store';

const authStore = useAuthStore();
const router = useRouter();

const handleLogout = async () => {
  await authStore.logout();
  router.push('/');
};
</script>

<template>
  <header class="navbar bg-base-100 shadow-md sticky top-0 z-50">
    <div class="container mx-auto">
      <div class="flex-1">
        <RouterLink to="/" class="btn btn-ghost text-xl font-bold text-primary">
          🛠️ Carpenters Ranking
        </RouterLink>
      </div>

      <div class="flex-none gap-2">
        <RouterLink to="/companies" class="btn btn-ghost">
          Find Carpenters
        </RouterLink>

        <template v-if="!authStore.isAuthenticated">
          <RouterLink to="/login" class="btn btn-ghost">
            Login
          </RouterLink>
          <RouterLink to="/register" class="btn btn-primary">
            Sign Up
          </RouterLink>
        </template>

        <template v-else>
          <RouterLink to="/dashboard" class="btn btn-ghost">
            Dashboard
          </RouterLink>

          <div class="dropdown dropdown-end">
            <div tabindex="0" role="button" class="btn btn-ghost btn-circle avatar placeholder">
              <div class="bg-neutral text-neutral-content rounded-full w-10">
                <span class="text-xs">{{ authStore.user?.email?.[0].toUpperCase() }}</span>
              </div>
            </div>
            <ul tabindex="0" class="mt-3 z-[1] p-2 shadow menu menu-sm dropdown-content bg-base-100 rounded-box w-52">
              <li class="menu-title">
                <span>{{ authStore.user?.email }}</span>
              </li>
              <li v-if="authStore.isCompany">
                <RouterLink to="/dashboard/company/profile">Profile Settings</RouterLink>
              </li>
              <li>
                <a @click="handleLogout">Logout</a>
              </li>
            </ul>
          </div>
        </template>
      </div>
    </div>
  </header>
</template>
