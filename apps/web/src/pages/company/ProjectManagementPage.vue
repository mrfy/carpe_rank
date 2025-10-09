<script setup lang="ts">
import { ref, onMounted } from 'vue';
import DefaultLayout from '../../layouts/DefaultLayout.vue';
import ProjectCard from '../../components/ProjectCard.vue';
import { projectApi } from '../../api/project.api';
import { useAuthStore } from '../../stores/auth.store';
import type { CreateProject, ProjectResponse } from '@carpenters-ranking/shared';

const authStore = useAuthStore();

const loading = ref(true);
const projects = ref<ProjectResponse[]>([]);
const error = ref<string | null>(null);

// Modal state
const showCreateModal = ref(false);
const showEditModal = ref(false);
const selectedProject = ref<ProjectResponse | null>(null);
const submitting = ref(false);

// Form data
const formData = ref<CreateProject>({
  title: '',
  description: '',
  images: [],
});

const selectedFiles = ref<File[]>([]);
const imagePreviewUrls = ref<string[]>([]);

const loadProjects = async () => {
  loading.value = true;
  error.value = null;
  try {
    if (!authStore.user?.company?.id) {
      throw new Error('No company ID found');
    }

    const response = await projectApi.getByCompanyId(authStore.user.company.id);
    projects.value = response.data.projects;
  } catch (err: any) {
    error.value = err.response?.data?.message || 'Failed to load projects';
  } finally {
    loading.value = false;
  }
};

const openCreateModal = () => {
  formData.value = {
    title: '',
    description: '',
    images: [],
  };
  selectedFiles.value = [];
  imagePreviewUrls.value = [];
  showCreateModal.value = true;
};

const openEditModal = (project: ProjectResponse) => {
  selectedProject.value = project;
  formData.value = {
    title: project.title,
    description: project.description || '',
    images: project.images || [],
  };
  imagePreviewUrls.value = project.images || [];
  selectedFiles.value = [];
  showEditModal.value = true;
};

const closeModals = () => {
  showCreateModal.value = false;
  showEditModal.value = false;
  selectedProject.value = null;
  formData.value = {
    title: '',
    description: '',
    images: [],
  };
  selectedFiles.value = [];
  imagePreviewUrls.value = [];
};

const handleFileSelect = (event: Event) => {
  const target = event.target as HTMLInputElement;
  if (!target.files) return;

  const files = Array.from(target.files);
  selectedFiles.value = [...selectedFiles.value, ...files];

  // Create preview URLs
  files.forEach(file => {
    const reader = new FileReader();
    reader.onload = e => {
      if (e.target?.result) {
        imagePreviewUrls.value.push(e.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  });
};

const removeImage = (index: number) => {
  selectedFiles.value.splice(index, 1);
  imagePreviewUrls.value.splice(index, 1);
};

const handleCreate = async () => {
  submitting.value = true;
  error.value = null;

  try {
    // Upload images first if any
    let imageUrls: string[] = [];
    if (selectedFiles.value.length > 0) {
      const uploadResponse = await projectApi.uploadImages(selectedFiles.value);
      imageUrls = uploadResponse.data.data.urls;
    }

    // Create project with uploaded image URLs
    await projectApi.create({
      ...formData.value,
      images: imageUrls,
    });

    // Reload projects
    await loadProjects();
    closeModals();
  } catch (err: any) {
    error.value = err.response?.data?.message || 'Failed to create project';
  } finally {
    submitting.value = false;
  }
};

const handleUpdate = async () => {
  if (!selectedProject.value) return;

  submitting.value = true;
  error.value = null;

  try {
    // Upload new images if any
    let newImageUrls: string[] = [];
    if (selectedFiles.value.length > 0) {
      const uploadResponse = await projectApi.uploadImages(selectedFiles.value);
      newImageUrls = uploadResponse.data.data.urls;
    }

    // Keep existing images and add new ones
    const existingImages =
      formData.value.images?.filter((img: string) => typeof img === 'string') || [];
    const allImages = [...existingImages, ...newImageUrls];

    await projectApi.update(selectedProject.value.id, {
      ...formData.value,
      images: allImages,
    });

    // Reload projects
    await loadProjects();
    closeModals();
  } catch (err: any) {
    error.value = err.response?.data?.message || 'Failed to update project';
  } finally {
    submitting.value = false;
  }
};

const handleDelete = async (projectId: string) => {
  if (!confirm('Are you sure you want to delete this project? This action cannot be undone.')) {
    return;
  }

  try {
    await projectApi.delete(projectId);
    await loadProjects();
  } catch (err: any) {
    error.value = err.response?.data?.message || 'Failed to delete project';
  }
};

onMounted(() => {
  loadProjects();
});
</script>

<template>
  <DefaultLayout>
    <div class="container mx-auto px-4 py-8">
      <!-- Header -->
      <div class="mb-8">
        <div class="flex items-center justify-between">
          <div>
            <h1 class="text-4xl font-bold mb-2">Project Gallery</h1>
            <p class="text-base-content/70">Showcase your best work to potential customers</p>
          </div>
          <button @click="openCreateModal" class="btn btn-primary">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 4v16m8-8H4"
              />
            </svg>
            Add Project
          </button>
        </div>
      </div>

      <!-- Error Alert -->
      <div v-if="error" class="alert alert-error mb-6">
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
        <span>{{ error }}</span>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div v-for="n in 6" :key="n" class="card bg-base-100 shadow">
          <div class="card-body">
            <div class="animate-pulse space-y-4">
              <div class="h-48 bg-base-300 rounded"></div>
              <div class="h-4 bg-base-300 rounded w-3/4"></div>
              <div class="h-4 bg-base-300 rounded"></div>
            </div>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div v-else-if="projects.length === 0" class="card bg-base-100 shadow">
        <div class="card-body text-center py-16">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="h-24 w-24 mx-auto text-base-content/30"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
          <h3 class="text-xl font-semibold mt-4">No projects yet</h3>
          <p class="text-base-content/70 mt-2 mb-6">
            Start building your portfolio by adding your first project
          </p>
          <button @click="openCreateModal" class="btn btn-primary">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 4v16m8-8H4"
              />
            </svg>
            Add Project
          </button>
        </div>
      </div>

      <!-- Projects Grid -->
      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div v-for="project in projects" :key="project.id" class="relative group">
          <ProjectCard :project="project" />

          <!-- Action Buttons -->
          <div
            class="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <button
              @click="openEditModal(project)"
              class="btn btn-sm btn-circle btn-primary"
              title="Edit"
            >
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
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
            </button>
            <button
              @click="handleDelete(project.id)"
              class="btn btn-sm btn-circle btn-error"
              title="Delete"
            >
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
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Create/Edit Modal -->
    <dialog
      :id="showCreateModal ? 'create_modal' : 'edit_modal'"
      class="modal"
      :class="{ 'modal-open': showCreateModal || showEditModal }"
    >
      <div class="modal-box max-w-2xl">
        <h3 class="font-bold text-2xl mb-6">
          {{ showCreateModal ? 'Add Project' : 'Edit Project' }}
        </h3>

        <form @submit.prevent="showCreateModal ? handleCreate() : handleUpdate()" class="space-y-6">
          <!-- Title -->
          <div class="form-control">
            <label class="label">
              <span class="label-text font-medium"
                >Project Title <span class="text-error">*</span></span
              >
            </label>
            <input
              v-model="formData.title"
              type="text"
              placeholder="e.g., Custom Oak Kitchen Cabinets"
              class="input input-bordered"
              required
            />
          </div>

          <!-- Description -->
          <div class="form-control">
            <label class="label">
              <span class="label-text font-medium"
                >Description <span class="text-error">*</span></span
              >
            </label>
            <textarea
              v-model="formData.description"
              class="textarea textarea-bordered h-32"
              placeholder="Describe the project, materials used, challenges overcome, etc..."
              required
            ></textarea>
          </div>

          <!-- Images -->
          <div class="form-control">
            <label class="label">
              <span class="label-text font-medium">Images</span>
            </label>
            <label
              class="label cursor-pointer border-2 border-dashed border-base-300 rounded-lg p-8 hover:border-primary transition-colors"
            >
              <div class="text-center w-full">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  class="h-12 w-12 mx-auto text-base-content/30 mb-2"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                <p class="font-medium mb-1">Click to upload images</p>
                <p class="text-sm text-base-content/60">PNG, JPG, WEBP up to 10MB each</p>
              </div>
              <input
                type="file"
                class="hidden"
                accept="image/png,image/jpeg,image/webp"
                multiple
                @change="handleFileSelect"
              />
            </label>

            <!-- Image Previews -->
            <div v-if="imagePreviewUrls.length > 0" class="grid grid-cols-3 gap-4 mt-4">
              <div v-for="(url, index) in imagePreviewUrls" :key="index" class="relative group">
                <img
                  :src="url"
                  :alt="`Preview ${index + 1}`"
                  class="w-full h-32 object-cover rounded-lg"
                />
                <button
                  type="button"
                  @click="removeImage(index)"
                  class="absolute top-2 right-2 btn btn-sm btn-circle btn-error opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  ✕
                </button>
              </div>
            </div>
          </div>

          <!-- Actions -->
          <div class="modal-action">
            <button type="button" @click="closeModals" class="btn btn-ghost">Cancel</button>
            <button type="submit" class="btn btn-primary" :disabled="submitting">
              <span v-if="submitting" class="loading loading-spinner loading-sm"></span>
              <span v-else>{{ showCreateModal ? 'Create Project' : 'Save Changes' }}</span>
            </button>
          </div>
        </form>
      </div>
      <form method="dialog" class="modal-backdrop" @click="closeModals">
        <button>close</button>
      </form>
    </dialog>
  </DefaultLayout>
</template>
