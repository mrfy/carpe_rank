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
    <div class="container mx-auto px-4 py-16">
      <div class="max-w-md mx-auto">
        <div class="card bg-base-100 shadow-xl">
          <div class="card-body">
            <h2 class="card-title text-3xl justify-center mb-6">Login</h2>

            <div v-if="authStore.error" class="alert alert-error mb-4">
              <span>{{ authStore.error }}</span>
            </div>

            <form @submit.prevent="handleLogin">
              <div class="form-control mb-4">
                <label class="label">
                  <span class="label-text">Email</span>
                </label>
                <input
                  v-model="email"
                  type="email"
                  placeholder="your@email.com"
                  class="input input-bordered"
                  required
                />
              </div>

              <div class="form-control mb-6">
                <label class="label">
                  <span class="label-text">Password</span>
                </label>
                <input
                  v-model="password"
                  type="password"
                  placeholder="••••••••"
                  class="input input-bordered"
                  required
                />
              </div>

              <button
                type="submit"
                class="btn btn-primary w-full"
                :disabled="authStore.loading"
              >
                <span v-if="authStore.loading" class="loading loading-spinner"></span>
                <span v-else>Login</span>
              </button>
            </form>

            <div class="divider">OR</div>

            <p class="text-center">
              Don't have an account?
              <RouterLink to="/register" class="link link-primary">Sign up</RouterLink>
            </p>
          </div>
        </div>
      </div>
    </div>
  </DefaultLayout>
</template>
