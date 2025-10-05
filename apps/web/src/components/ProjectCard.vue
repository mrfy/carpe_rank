<script setup lang="ts">
interface Project {
  id: string;
  title: string;
  description: string | null;
  images: string[];
  createdAt: string;
}

interface Props {
  project: Project;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  click: [];
}>();

const primaryImage = props.project.images?.[0] || '/placeholder-project.jpg';
</script>

<template>
  <div
    class="card bg-base-100 shadow-md hover:shadow-xl transition-all cursor-pointer group"
    @click="emit('click')"
  >
    <!-- Project Image -->
    <figure class="relative overflow-hidden aspect-square">
      <img
        :src="primaryImage"
        :alt="project.title"
        class="object-cover w-full h-full group-hover:scale-110 transition-transform duration-300"
      />
      <div
        class="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <div class="absolute bottom-0 left-0 right-0 p-4 text-white">
          <p class="font-semibold">View Project</p>
        </div>
      </div>
    </figure>

    <div class="card-body p-4">
      <h3 class="card-title text-base">{{ project.title }}</h3>
      <p v-if="project.description" class="text-sm text-base-content/70 line-clamp-2">
        {{ project.description }}
      </p>
    </div>
  </div>
</template>
