<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../../stores/auth.store';
import DefaultLayout from '../../layouts/DefaultLayout.vue';
import { Role } from '@carpenters-ranking/shared';

const router = useRouter();
const authStore = useAuthStore();

const role = ref<Role.CUSTOMER | Role.COMPANY>(Role.CUSTOMER);
const email = ref('');
const password = ref('');
const firstName = ref('');
const lastName = ref('');
const companyName = ref('');
const phone = ref('');

const handleRegister = async () => {
  try {
    await authStore.register({
      email: email.value,
      password: password.value,
      role: role.value,
      firstName: role.value === Role.CUSTOMER ? firstName.value : undefined,
      lastName: role.value === Role.CUSTOMER ? lastName.value : undefined,
      companyName: role.value === Role.COMPANY ? companyName.value : undefined,
      phone: phone.value || undefined,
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
            <h2 class="text-3xl font-bold text-center mb-8">Sign Up</h2>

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

            <form @submit.prevent="handleRegister" class="space-y-6">
              <!-- Role Selection -->
              <div class="form-control w-full">
                <label class="label">
                  <span class="label-text font-medium">I am a...</span>
                </label>
                <div class="grid grid-cols-2 gap-3">
                  <label
                    class="cursor-pointer border-2 rounded-lg p-4 transition-all"
                    :class="
                      role === 'customer'
                        ? 'border-primary bg-primary/5'
                        : 'border-base-300 hover:border-primary/50'
                    "
                  >
                    <div class="flex items-center justify-between">
                      <span class="font-medium">Customer</span>
                      <input
                        v-model="role"
                        type="radio"
                        value="customer"
                        class="radio radio-primary"
                      />
                    </div>
                  </label>
                  <label
                    class="cursor-pointer border-2 rounded-lg p-4 transition-all"
                    :class="
                      role === 'company'
                        ? 'border-primary bg-primary/5'
                        : 'border-base-300 hover:border-primary/50'
                    "
                  >
                    <div class="flex items-center justify-between">
                      <span class="font-medium">Carpenter</span>
                      <input
                        v-model="role"
                        type="radio"
                        value="company"
                        class="radio radio-primary"
                      />
                    </div>
                  </label>
                </div>
              </div>

              <!-- Customer Fields -->
              <template v-if="role === 'customer'">
                <div class="grid grid-cols-2 gap-4">
                  <div class="form-control w-full">
                    <label class="label">
                      <span class="label-text font-medium">First Name</span>
                    </label>
                    <input
                      v-model="firstName"
                      type="text"
                      placeholder="John"
                      class="input input-bordered w-full"
                    />
                  </div>
                  <div class="form-control w-full">
                    <label class="label">
                      <span class="label-text font-medium">Last Name</span>
                    </label>
                    <input
                      v-model="lastName"
                      type="text"
                      placeholder="Doe"
                      class="input input-bordered w-full"
                    />
                  </div>
                </div>
              </template>

              <!-- Company Fields -->
              <template v-if="role === 'company'">
                <div class="form-control w-full">
                  <label class="label">
                    <span class="label-text font-medium">Company Name</span>
                  </label>
                  <input
                    v-model="companyName"
                    type="text"
                    placeholder="Your Company Name"
                    class="input input-bordered w-full"
                    required
                  />
                </div>
              </template>

              <!-- Common Fields -->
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
                <label class="label">
                  <span class="label-text-alt text-base-content/60"
                    >Min. 8 characters with uppercase, lowercase, and number</span
                  >
                </label>
              </div>

              <div class="form-control w-full">
                <label class="label">
                  <span class="label-text font-medium"
                    >Phone <span class="text-base-content/60 font-normal">(optional)</span></span
                  >
                </label>
                <input
                  v-model="phone"
                  type="tel"
                  placeholder="+1 (555) 000-0000"
                  class="input input-bordered w-full"
                />
              </div>

              <button
                type="submit"
                class="btn btn-primary w-full text-white"
                :disabled="authStore.loading"
              >
                <span v-if="authStore.loading" class="loading loading-spinner"></span>
                <span v-else>Create Account</span>
              </button>
            </form>

            <div class="divider my-6">OR</div>

            <p class="text-center text-base-content/70">
              Already have an account?
              <RouterLink to="/login" class="link link-primary font-medium">Login</RouterLink>
            </p>
          </div>
        </div>
      </div>
    </div>
  </DefaultLayout>
</template>
