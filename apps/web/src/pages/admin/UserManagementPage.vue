<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import DefaultLayout from '../../layouts/DefaultLayout.vue';
import StatusBadge from '../../components/StatusBadge.vue';
import { adminApi, type UserWithDetails } from '../../api/admin.api';
import { Role } from '@carpenters-ranking/shared';
const router = useRouter();

const loading = ref(true);
const error = ref<string | null>(null);
const users = ref<UserWithDetails[]>([]);
const roleFilter = ref<'all' | Role>('all');
const searchQuery = ref('');

const filteredUsers = computed(() => {
  let filtered = users.value;

  // Filter by search query
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase();
    filtered = filtered.filter(user => {
      const email = user.email.toLowerCase();
      const customerName = user.customer
        ? `${user.customer.firstName || ''} ${user.customer.lastName || ''}`.toLowerCase()
        : '';
      const companyName = user.company?.name.toLowerCase() || '';

      return email.includes(query) || customerName.includes(query) || companyName.includes(query);
    });
  }

  return filtered;
});

const loadUsers = async () => {
  loading.value = true;
  error.value = null;
  try {
    const params = roleFilter.value !== 'all' ? { role: roleFilter.value } : undefined;
    const response = await adminApi.getUsers(params);
    users.value = response.data.data;
  } catch (err: any) {
    error.value = err.response?.data?.message || 'Failed to load users';
  } finally {
    loading.value = false;
  }
};

const handleRoleFilterChange = () => {
  loadUsers();
};

const handleDeleteUser = async (userId: string, userEmail: string) => {
  if (
    !confirm(`Are you sure you want to delete user "${userEmail}"? This action cannot be undone.`)
  ) {
    return;
  }

  try {
    await adminApi.deleteUser(userId);
    users.value = users.value.filter(u => u.id !== userId);
  } catch (err: any) {
    alert(err.response?.data?.message || 'Failed to delete user');
  }
};

const getUserDisplayName = (user: UserWithDetails): string => {
  if (user.company) {
    return user.company.name;
  }
  if (user.customer?.firstName || user.customer?.lastName) {
    return `${user.customer.firstName || ''} ${user.customer.lastName || ''}`.trim();
  }
  return user.email;
};

const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

onMounted(() => {
  loadUsers();
});
</script>

<template>
  <DefaultLayout>
    <div class="container mx-auto px-4 py-8 max-w-7xl">
      <!-- Header -->
      <div class="mb-8">
        <div class="flex items-center gap-4 mb-4">
          <button @click="router.push('/dashboard')" class="btn btn-ghost btn-sm">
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
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Back to Dashboard
          </button>
        </div>
        <h1 class="text-4xl font-bold mb-2">User Management</h1>
        <p class="text-base-content/70">View and manage all platform users</p>
      </div>

      <!-- Filters -->
      <div class="card bg-base-100 shadow mb-6">
        <div class="card-body">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <!-- Role Filter -->
            <div class="form-control">
              <label class="label">
                <span class="label-text font-semibold">Filter by Role</span>
              </label>
              <select
                v-model="roleFilter"
                @change="handleRoleFilterChange"
                class="select select-bordered"
              >
                <option value="all">All Roles</option>
                <option value="customer">Customers</option>
                <option value="company">Companies</option>
                <option value="admin">Admins</option>
              </select>
            </div>

            <!-- Search -->
            <div class="form-control">
              <label class="label">
                <span class="label-text font-semibold">Search Users</span>
              </label>
              <input
                v-model="searchQuery"
                type="text"
                placeholder="Search by name or email..."
                class="input input-bordered"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="text-center py-16">
        <span class="loading loading-spinner loading-lg text-primary"></span>
        <p class="mt-4 text-base-content/70">Loading users...</p>
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="alert alert-error">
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

      <!-- Users Table -->
      <div v-else class="card bg-base-100 shadow">
        <div class="card-body p-0">
          <div class="overflow-x-auto">
            <table class="table table-zebra">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Details</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="user in filteredUsers" :key="user.id">
                  <!-- User Name/Display -->
                  <td>
                    <div class="font-medium">{{ getUserDisplayName(user) }}</div>
                  </td>

                  <!-- Email -->
                  <td>
                    <div class="text-sm text-base-content/70">{{ user.email }}</div>
                  </td>

                  <!-- Role -->
                  <td>
                    <StatusBadge
                      :status="'accepted'"
                      :variant="
                        user.role === Role.ADMIN
                          ? 'error'
                          : user.role === Role.COMPANY
                            ? 'success'
                            : 'info'
                      "
                    />
                  </td>

                  <!-- Details -->
                  <td>
                    <div v-if="user.company" class="text-sm">
                      <div class="text-base-content/70">
                        {{ user.company.city
                        }}{{ user.company.city && user.company.state ? ', ' : ''
                        }}{{ user.company.state }}
                      </div>
                    </div>
                    <div v-else-if="user.customer?.phone" class="text-sm text-base-content/70">
                      {{ user.customer.phone }}
                    </div>
                    <div v-else class="text-sm text-base-content/40">No details</div>
                  </td>

                  <!-- Joined Date -->
                  <td>
                    <div class="text-sm">{{ formatDate(user.createdAt) }}</div>
                  </td>

                  <!-- Actions -->
                  <td>
                    <button
                      v-if="user.role !== 'admin'"
                      @click="handleDeleteUser(user.id, user.email)"
                      class="btn btn-ghost btn-sm text-error"
                    >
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
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                      Delete
                    </button>
                    <span v-else class="text-sm text-base-content/40">Protected</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Results Count -->
          <div class="p-4 border-t border-base-200">
            <p class="text-sm text-base-content/60">
              Showing {{ filteredUsers.length }} of {{ users.length }} users
            </p>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div v-if="!loading && !error && filteredUsers.length === 0" class="text-center py-16">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          class="h-24 w-24 mx-auto text-base-content/30 mb-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
          />
        </svg>
        <h3 class="text-xl font-semibold mb-2">No users found</h3>
        <p class="text-base-content/70">Try adjusting your filters or search query</p>
      </div>
    </div>
  </DefaultLayout>
</template>
