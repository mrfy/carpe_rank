<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import DefaultLayout from '../layouts/DefaultLayout.vue';

const router = useRouter();
const searchQuery = ref('');
const zipCode = ref('');

const handleSearch = () => {
  router.push({
    name: 'companies',
    query: {
      search: searchQuery.value,
      zipCode: zipCode.value,
    },
  });
};

const categories = [
  { name: 'Furniture', icon: '🪑', slug: 'furniture' },
  { name: 'Kitchens', icon: '🍳', slug: 'kitchens' },
  { name: 'Flooring', icon: '🏠', slug: 'flooring' },
  { name: 'Stairs', icon: '🪜', slug: 'stairs' },
  { name: 'Doors & Windows', icon: '🚪', slug: 'doors-windows' },
  { name: 'Decking', icon: '🌲', slug: 'decking' },
  { name: 'Framing', icon: '🔨', slug: 'framing' },
  { name: 'Finishing', icon: '✨', slug: 'finishing' },
];

const navigateToCategory = (slug: string) => {
  router.push({ name: 'companies', query: { specialization: slug } });
};
</script>

<template>
  <DefaultLayout>
    <!-- Hero Section -->
    <section class="bg-gradient-to-r from-primary-500 to-primary-600 text-white">
      <div class="container mx-auto px-4 py-20">
        <div class="max-w-4xl mx-auto text-center">
          <h1 class="text-5xl font-bold mb-6">Find the Perfect Carpenter for Your Project</h1>
          <p class="text-xl mb-8 text-primary-50">
            Connect with skilled carpenters in your area. Compare quotes, read reviews, and hire
            with confidence.
          </p>

          <!-- Search Bar -->
          <div class="card bg-white text-base-content p-6 shadow-xl">
            <div class="flex flex-col md:flex-row gap-4">
              <input
                v-model="searchQuery"
                type="text"
                placeholder="What do you need help with?"
                class="input input-bordered flex-1"
                @keyup.enter="handleSearch"
              />
              <input
                v-model="zipCode"
                type="text"
                placeholder="Zip Code"
                class="input input-bordered w-full md:w-32"
                @keyup.enter="handleSearch"
              />
              <button class="btn btn-accent" @click="handleSearch">Search Carpenters</button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Categories Section -->
    <section class="relative py-16 bg-base-100 overflow-hidden">
      <!-- Subtle background pattern -->
      <div class="absolute inset-0 opacity-5">
        <div
          class="absolute inset-0"
          style="
            background-image: radial-gradient(circle, #0d9488 1px, transparent 1px);
            background-size: 40px 40px;
          "
        ></div>
      </div>

      <div class="container mx-auto px-4 relative z-10">
        <h2 class="text-3xl font-bold text-center mb-12">Popular Categories</h2>

        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-5xl mx-auto">
          <button
            v-for="category in categories"
            :key="category.slug"
            class="card bg-base-200 hover:bg-primary-50 hover:shadow-lg transition-all cursor-pointer p-6 text-center"
            @click="navigateToCategory(category.slug)"
          >
            <div class="text-4xl mb-2">{{ category.icon }}</div>
            <div class="font-semibold">{{ category.name }}</div>
          </button>
        </div>
      </div>
    </section>

    <!-- How It Works Section -->
    <section class="relative py-16 bg-base-200 overflow-hidden">
      <!-- Decorative elements -->
      <div class="absolute inset-0 opacity-5">
        <!-- Diagonal lines resembling wood planks -->
        <div
          class="absolute top-0 left-0 w-full h-full"
          style="
            background-image: repeating-linear-gradient(
              45deg,
              transparent,
              transparent 35px,
              #0d9488 35px,
              #0d9488 36px
            );
          "
        ></div>
      </div>

      <div class="container mx-auto px-4 relative z-10">
        <h2 class="text-3xl font-bold text-center mb-12">How It Works</h2>

        <div class="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <div class="text-center">
            <div
              class="w-16 h-16 bg-primary text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4"
            >
              1
            </div>
            <h3 class="text-xl font-semibold mb-2">Post Your Project</h3>
            <p class="text-base-content/70">
              Describe your carpentry needs and upload photos to get accurate quotes
            </p>
          </div>

          <div class="text-center">
            <div
              class="w-16 h-16 bg-primary text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4"
            >
              2
            </div>
            <h3 class="text-xl font-semibold mb-2">Receive Offers</h3>
            <p class="text-base-content/70">
              Qualified carpenters send you competitive quotes with timelines
            </p>
          </div>

          <div class="text-center">
            <div
              class="w-16 h-16 bg-primary text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4"
            >
              3
            </div>
            <h3 class="text-xl font-semibold mb-2">Hire & Review</h3>
            <p class="text-base-content/70">
              Choose the best carpenter and leave a review after the job is done
            </p>
          </div>
        </div>

        <div class="text-center mt-12">
          <RouterLink to="/register" class="btn btn-primary btn-lg"> Get Started Today </RouterLink>
        </div>
      </div>
    </section>
  </DefaultLayout>
</template>
