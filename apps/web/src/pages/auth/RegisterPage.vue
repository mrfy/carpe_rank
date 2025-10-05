<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../../stores/auth.store';
import DefaultLayout from '../../layouts/DefaultLayout.vue';

const router = useRouter();
const authStore = useAuthStore();

const role = ref<'customer' | 'company'>('customer');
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
      firstName: role.value === 'customer' ? firstName.value : undefined,
      lastName: role.value === 'customer' ? lastName.value : undefined,
      companyName: role.value === 'company' ? companyName.value : undefined,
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
    <div class="container mx-auto px-4 py-16">
      <div class="max-w-md mx-auto">
        <div class="card bg-base-100 shadow-xl">
          <div class="card-body">
            <h2 class="card-title text-3xl justify-center mb-6">Sign Up</h2>

            <div v-if="authStore.error" class="alert alert-error mb-4">
              <span>{{ authStore.error }}</span>
            </div>

            <form @submit.prevent="handleRegister">
              <!-- Role Selection -->
              <div class="form-control mb-4">
                <label class="label">
                  <span class="label-text">I am a...</span>
                </label>
                <div class="flex gap-4">
                  <label class="label cursor-pointer flex-1 border rounded-lg p-4" :class="{ 'border-primary bg-primary-50': role === 'customer' }">
                    <span class="label-text">Customer</span>
                    <input v-model="role" type="radio" value="customer" class="radio radio-primary" />
                  </label>
                  <label class="label cursor-pointer flex-1 border rounded-lg p-4" :class="{ 'border-primary bg-primary-50': role === 'company' }">
                    <span class="label-text">Carpenter</span>
                    <input v-model="role" type="radio" value="company" class="radio radio-primary" />
                  </label>
                </div>
              </div>

              <!-- Customer Fields -->
              <template v-if="role === 'customer'">
                <div class="grid grid-cols-2 gap-4 mb-4">
                  <div class="form-control">
                    <label class="label"><span class="label-text">First Name</span></label>
                    <input v-model="firstName" type="text" class="input input-bordered" />
                  </div>
                  <div class="form-control">
                    <label class="label"><span class="label-text">Last Name</span></label>
                    <input v-model="lastName" type="text" class="input input-bordered" />
                  </div>
                </div>
              </template>

              <!-- Company Fields -->
              <template v-if="role === 'company'">
                <div class="form-control mb-4">
                  <label class="label"><span class="label-text">Company Name</span></label>
                  <input v-model="companyName" type="text" class="input input-bordered" required />
                </div>
              </template>

              <!-- Common Fields -->
              <div class="form-control mb-4">
                <label class="label"><span class="label-text">Email</span></label>
                <input v-model="email" type="email" class="input input-bordered" required />
              </div>

              <div class="form-control mb-4">
                <label class="label"><span class="label-text">Password</span></label>
                <input v-model="password" type="password" class="input input-bordered" required />
                <label class="label"><span class="label-text-alt">Min. 8 characters with uppercase, lowercase, and number</span></label>
              </div>

              <div class="form-control mb-6">
                <label class="label"><span class="label-text">Phone (optional)</span></label>
                <input v-model="phone" type="tel" class="input input-bordered" />
              </div>

              <button type="submit" class="btn btn-primary w-full" :disabled="authStore.loading">
                <span v-if="authStore.loading" class="loading loading-spinner"></span>
                <span v-else>Create Account</span>
              </button>
            </form>

            <div class="divider">OR</div>

            <p class="text-center">
              Already have an account?
              <RouterLink to="/login" class="link link-primary">Login</RouterLink>
            </p>
          </div>
        </div>
      </div>
    </div>
  </DefaultLayout>
</template>
