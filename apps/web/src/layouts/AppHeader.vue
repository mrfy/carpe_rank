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
  <header class="bg-white border-b border-base-200 sticky top-0 z-50 shadow-sm">
    <div class="navbar container mx-auto px-4">
      <!-- Logo -->
      <div class="flex-1">
        <RouterLink to="/" class="flex items-center gap-2 hover:opacity-80 transition-opacity">
          <img src="/logo.svg" alt="Carpenters Ranking Logo" class="w-8 h-8" />
          <span class="text-xl font-bold text-primary hidden sm:inline">Carpenters Ranking</span>
          <span class="text-xl font-bold text-primary sm:hidden">CR</span>
        </RouterLink>
      </div>

      <!-- Navigation -->
      <div class="flex-none">
        <div class="flex items-center gap-2">
          <!-- Find Carpenters Link -->
          <RouterLink
            to="/companies"
            class="px-3 py-2 rounded-lg font-medium text-base-content hover:bg-base-200 transition-colors"
          >
            Find Carpenters
          </RouterLink>

          <!-- Guest Menu -->
          <template v-if="!authStore.isAuthenticated">
            <RouterLink
              to="/login"
              class="px-3 py-2 rounded-lg font-medium text-base-content hover:bg-base-200 transition-colors"
            >
              Log In
            </RouterLink>
            <RouterLink to="/register" class="btn btn-accent btn-sm text-white">
              Sign Up
            </RouterLink>
          </template>

          <!-- Authenticated Menu -->
          <template v-else>
            <RouterLink
              to="/dashboard"
              class="px-3 py-2 rounded-lg font-medium text-base-content hover:bg-base-200 transition-colors"
            >
              Dashboard
            </RouterLink>

            <!-- User Dropdown -->
            <div class="dropdown dropdown-end">
              <div
                tabindex="0"
                role="button"
                class="cursor-pointer hover:opacity-80 transition-opacity"
              >
                <div
                  class="bg-primary text-primary-content rounded-full w-10 h-10 flex items-center justify-center"
                >
                  <span class="text-sm font-semibold">{{
                    authStore.user?.email?.[0].toUpperCase()
                  }}</span>
                </div>
              </div>
              <ul
                tabindex="0"
                class="dropdown-content menu menu-sm mt-3 z-[1] p-2 shadow-lg bg-base-100 rounded-box w-52 border border-base-200"
              >
                <li class="menu-title px-4 py-2">
                  <span class="text-xs font-normal text-base-content/70">{{
                    authStore.user?.email
                  }}</span>
                </li>
                <li class="menu-title px-4 py-1">
                  <span
                    class="badge badge-sm"
                    :class="authStore.isCompany ? 'badge-primary' : 'badge-secondary'"
                  >
                    {{
                      authStore.isCompany ? 'Company' : authStore.isCustomer ? 'Customer' : 'User'
                    }}
                  </span>
                </li>
                <div class="divider my-1"></div>
                <li v-if="authStore.isCompany">
                  <RouterLink to="/dashboard/company/profile">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      class="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                      />
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                    </svg>
                    Profile Settings
                  </RouterLink>
                </li>
                <li>
                  <a @click="handleLogout" class="text-error">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      class="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                      />
                    </svg>
                    Logout
                  </a>
                </li>
              </ul>
            </div>
          </template>
        </div>
      </div>
    </div>
  </header>
</template>
