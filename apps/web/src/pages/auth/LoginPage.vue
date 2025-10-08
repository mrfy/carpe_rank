<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../../stores/auth.store';
import DefaultLayout from '../../layouts/DefaultLayout.vue';

const router = useRouter();
const authStore = useAuthStore();

const email = ref('');
const password = ref('');

const handleLogin = async () => {
  try {
    await authStore.login({
      email: email.value,
      password: password.value,
    });
    router.push('/dashboard');
  } catch (error) {
    // Error is handled in store
  }
};
</script>

<template>
  <DefaultLayout>
    <div class="min-h-screen bg-base-200 flex items-center justify-center px-4 py-16">
      <div class="w-full max-w-md">
        <div class="card bg-base-100 shadow-2xl">
          <div class="card-body p-8">
            <h2 class="text-3xl font-bold text-center mb-8">Login</h2>

            <div v-if="authStore.error" class="alert alert-error mb-6">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                class="h-6 w-6 shrink-0 stroke-current"
                fill="none"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span>{{ authStore.error }}</span>
            </div>

            <form @submit.prevent="handleLogin" class="space-y-6">
              <div class="form-control w-full">
                <label class="label">
                  <span class="label-text font-medium">Email</span>
                </label>
                <input
                  v-model="email"
                  type="email"
                  placeholder="your@email.com"
                  class="input input-bordered w-full"
                  required
                />
              </div>

              <div class="form-control w-full">
                <label class="label">
                  <span class="label-text font-medium">Password</span>
                </label>
                <input
                  v-model="password"
                  type="password"
                  placeholder="••••••••"
                  class="input input-bordered w-full"
                  required
                />
              </div>

              <button
                type="submit"
                class="btn btn-primary w-full text-white"
                :disabled="authStore.loading"
              >
                <span v-if="authStore.loading" class="loading loading-spinner"></span>
                <span v-else>Login</span>
              </button>
            </form>

            <div class="divider my-6">OR</div>

            <p class="text-center text-base-content/70">
              Don't have an account?
              <RouterLink to="/register" class="link link-primary font-medium">Sign up</RouterLink>
            </p>
          </div>
        </div>
      </div>
    </div>
  </DefaultLayout>
</template>
