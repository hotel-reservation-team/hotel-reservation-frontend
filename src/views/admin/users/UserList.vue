<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  ChevronLeft,
  ChevronRight,
  CircleDot,
  Info,
  Plus,
  Search,
  X,
} from 'lucide-vue-next';
import {
  activateUser,
  deactivateUser,
  getUserList,
  isUserApiConfigured,
  UserRequestError,
} from '../../../services/userService';
import type { ManagedUser, ManagedUserStatus, UserListFilters } from '../../../types/user';
import RoomTypeNotice from '../../../components/admin/room-types/RoomTypeNotice.vue';
import ReservationToast from '../../../components/reservation/ReservationToast.vue';
import UserTable from '../../../components/admin/users/UserTable.vue';
import UserStatusDialog from '../../../components/admin/users/UserStatusDialog.vue';

const route = useRoute();
const router = useRouter();

const apiConfigured = computed(() => isUserApiConfigured());

const users = ref<ManagedUser[]>([]);
const loading = ref(false);
const error = ref<string | null>(null);
const toastMessage = ref('');

const searchQuery = ref('');
const selectedStatus = ref<'ALL' | ManagedUserStatus>('ALL');
const perPage = ref(10);
const currentPage = ref(1);
const lastPage = ref(1);
const total = ref(0);

const dialogUser = ref<ManagedUser | null>(null);
const dialogAction = ref<'activate' | 'deactivate'>('activate');
const statusSubmitting = ref(false);
const busyUserId = ref<string | null>(null);

let latestRequest = 0;
let filterTimer: ReturnType<typeof setTimeout> | undefined;
let toastTimer: ReturnType<typeof setTimeout> | undefined;

const hasFilters = computed(() =>
  Boolean(searchQuery.value.trim() || selectedStatus.value !== 'ALL')
);

const visibleUsers = computed(() => {
  const search = searchQuery.value.trim().toLowerCase();

  return users.value.filter((user) => {
    const matchesSearch =
      !search ||
      user.name.toLowerCase().includes(search) ||
      user.email.toLowerCase().includes(search);
    const matchesStatus =
      selectedStatus.value === 'ALL' ||
      user.isActive === (selectedStatus.value === 'active');

    return matchesSearch && matchesStatus;
  });
});

const rangeStart = computed(() =>
  total.value === 0 ? 0 : (currentPage.value - 1) * perPage.value + 1
);

const rangeEnd = computed(() =>
  Math.min(currentPage.value * perPage.value, total.value)
);

function showToast(message: string): void {
  toastMessage.value = message;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastMessage.value = '';
  }, 4000);
}

function buildFilters(page: number): UserListFilters {
  const filters: UserListFilters = {
    page,
    per_page: perPage.value,
  };
  const search = searchQuery.value.trim();
  if (search) filters.search = search;
  if (selectedStatus.value !== 'ALL') filters.status = selectedStatus.value;
  return filters;
}

async function fetchUsers(page = currentPage.value): Promise<void> {
  if (!apiConfigured.value) {
    users.value = [];
    total.value = 0;
    lastPage.value = 1;
    currentPage.value = 1;
    loading.value = false;
    error.value = null;
    return;
  }

  currentPage.value = Math.max(1, page);
  const requestId = ++latestRequest;
  loading.value = true;
  error.value = null;

  try {
    const result = await getUserList(buildFilters(currentPage.value));
    if (requestId !== latestRequest) return;

    users.value = result.data;
    currentPage.value = result.current_page;
    perPage.value = result.per_page;
    total.value = result.total;
    lastPage.value = result.last_page;
  } catch (err) {
    if (requestId !== latestRequest) return;
    error.value =
      err instanceof Error ? err.message : 'Failed to load user accounts.';
  } finally {
    if (requestId === latestRequest) loading.value = false;
  }
}

watch([searchQuery, selectedStatus, perPage], () => {
  if (filterTimer) clearTimeout(filterTimer);
  filterTimer = setTimeout(() => {
    void fetchUsers(1);
  }, 300);
});

onMounted(() => {
  if (route.query.created === '1') {
    showToast('User account created successfully.');
    void router.replace({ name: 'users' });
  }
  void fetchUsers(1);
});

onBeforeUnmount(() => {
  if (filterTimer) clearTimeout(filterTimer);
  if (toastTimer) clearTimeout(toastTimer);
  latestRequest += 1;
});

function clearFilters(): void {
  searchQuery.value = '';
  selectedStatus.value = 'ALL';
  perPage.value = 10;
}

function goToCreate(): void {
  void router.push({ name: 'user-create' });
}

function goToDetails(user: ManagedUser): void {
  void router.push({ name: 'user-detail', params: { id: user.id } });
}

function goToEdit(user: ManagedUser): void {
  void router.push({ name: 'user-edit', params: { id: user.id } });
}

function openStatusDialog(user: ManagedUser, action: 'activate' | 'deactivate'): void {
  if (statusSubmitting.value) return;
  error.value = null;
  dialogUser.value = user;
  dialogAction.value = action;
}

function closeStatusDialog(): void {
  if (statusSubmitting.value) return;
  dialogUser.value = null;
}

async function confirmStatusChange(): Promise<void> {
  if (!dialogUser.value || statusSubmitting.value) return;

  const target = dialogUser.value;
  const action = dialogAction.value;
  statusSubmitting.value = true;
  busyUserId.value = target.id;
  error.value = null;

  try {
    if (action === 'activate') {
      await activateUser(target.id);
      showToast(`${target.name} has been activated.`);
    } else {
      await deactivateUser(target.id);
      showToast(`${target.name} has been deactivated.`);
    }
    dialogUser.value = null;
    await fetchUsers(currentPage.value);
  } catch (err) {
    dialogUser.value = null;
    if (err instanceof UserRequestError) {
      error.value = err.message;
    } else {
      error.value =
        err instanceof Error
          ? err.message
          : `Failed to ${action} user account.`;
    }
  } finally {
    statusSubmitting.value = false;
    busyUserId.value = null;
  }
}
</script>

<template>
  <section class="min-h-full bg-[#F4F8F1] text-[#0F3D2E]">
    <ReservationToast :message="toastMessage" @dismiss="toastMessage = ''" />

    <div class="mx-auto max-w-7xl space-y-6">
      <!-- Page Header -->
      <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div class="min-w-0">
          <p class="text-[11px] font-bold uppercase tracking-wider text-[#174A3A]">
            Administration
          </p>
          <h1 class="mt-1 text-2xl font-bold tracking-tight text-[#0F3D2E] sm:text-3xl">
            User Management
          </h1>
          <p class="mt-1 text-sm text-[#6B7280]">
            Manage receptionist accounts, review access status, and maintain staff records. Hotel guests and customers are not listed here.
          </p>
        </div>

        <button
          type="button"
          class="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-[#174A3A] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0F3D2E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#174A3A] sm:mt-5 sm:w-auto"
          @click="goToCreate"
        >
          <Plus class="h-4 w-4" :stroke-width="2.2" aria-hidden="true" />
          <span>Create User</span>
        </button>
      </div>

      <div
        v-if="!apiConfigured"
        role="status"
        class="flex items-start gap-3 rounded-xl border border-[#E8D7B0] bg-[#FFF9EA] px-4 py-3.5 text-sm text-[#755B22]"
      >
        <Info class="mt-0.5 h-4 w-4 shrink-0 text-[#A17A26]" aria-hidden="true" />
        <div class="space-y-1">
          <p class="font-semibold">Backend API endpoints need confirmation</p>
          <p class="text-xs leading-5 text-[#806F4C]">
            No mock data is loaded. Configure the confirmed Laravel User Management endpoints
            (starting with <code class="rounded bg-white/80 px-1 py-0.5 font-mono text-[11px]">VITE_USERS_ENDPOINT</code>)
            in your environment file. See
            <code class="rounded bg-white/80 px-1 py-0.5 font-mono text-[11px]">docs/user-management-backend-handoff.md</code>
            for the required contract details.
          </p>
        </div>
      </div>

      <RoomTypeNotice v-if="error" tone="error" :message="error">
        <template #action>
          <button
            v-if="apiConfigured"
            type="button"
            class="rounded-md px-2 py-1 text-xs font-semibold text-[#991B1B] underline underline-offset-2 hover:bg-white/70 focus-visible:outline-2 focus-visible:outline-[#991B1B]"
            @click="fetchUsers(currentPage)"
          >
            Retry
          </button>
        </template>
      </RoomTypeNotice>

      <div class="rounded-2xl border border-[#DCE6DC] bg-white p-4 shadow-sm sm:p-5">
        <div class="mb-3 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 class="text-lg font-semibold text-[#0F3D2E] sm:text-xl">User List</h2>
            <p class="mt-0.5 text-sm text-[#6B7280]">
              Receptionist accounts authorized to access the hotel staff workspace.
            </p>
          </div>
          <label class="block w-full text-sm font-medium text-[#174A3A] sm:w-auto">
            <span class="mb-1.5 block">Display per page</span>
            <select
              v-model.number="perPage"
              aria-label="Users per page"
              class="h-10 w-full rounded-lg border border-[#D1D5DB] bg-white px-3 text-sm font-normal text-[#0F3D2E] outline-none transition focus:border-[#174A3A] focus:ring-2 focus:ring-[#174A3A]/10 sm:w-auto sm:min-w-36"
            >
              <option :value="10">10 per page</option>
              <option :value="20">20 per page</option>
              <option :value="50">50 per page</option>
            </select>
          </label>
        </div>

        <!-- Search and status filter -->
        <div class="mb-4 grid grid-cols-1 gap-3 rounded-xl border border-[#DCE6DC] bg-[#F4F8F1] p-3 sm:grid-cols-12 sm:p-4">
          <div class="sm:col-span-7 lg:col-span-8">
            <label
              for="user-search"
              class="mb-1.5 block text-sm font-medium text-[#174A3A]"
            >
              Search users
            </label>
            <div class="relative">
              <Search
                class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]"
                aria-hidden="true"
              />
              <input
                id="user-search"
                v-model="searchQuery"
                type="search"
                placeholder="Search by name or email..."
                aria-label="Search users by name or email"
                class="h-11 w-full rounded-lg border border-[#D1D5DB] bg-white pl-9 pr-3 text-base text-[#0F3D2E] outline-none transition placeholder:text-[#6B7280] focus:border-[#174A3A] focus:ring-2 focus:ring-[#174A3A]/10"
              />
            </div>
          </div>

          <div class="sm:col-span-5 lg:col-span-4">
            <label
              for="user-status-filter"
              class="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-[#174A3A]"
            >
              <CircleDot class="h-3.5 w-3.5 text-[#6B7280]" aria-hidden="true" />
              Account status
            </label>
            <div class="flex items-center gap-2">
              <select
                id="user-status-filter"
                v-model="selectedStatus"
                aria-label="Filter users by account status"
                class="h-11 w-full rounded-lg border border-[#D1D5DB] bg-white px-3 text-sm text-[#0F3D2E] outline-none transition focus:border-[#174A3A] focus:ring-2 focus:ring-[#174A3A]/10"
              >
                <option value="ALL">All statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>

              <button
                v-if="hasFilters"
                type="button"
                aria-label="Clear filters"
                title="Clear filters"
                class="inline-flex h-11 shrink-0 items-center justify-center rounded-lg border border-[#D1D5DB] bg-white px-3 text-xs font-semibold text-[#174A3A] transition hover:bg-[#F4F8F1] focus-visible:outline-2 focus-visible:outline-[#174A3A]"
                @click="clearFilters"
              >
                <X class="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <!-- Loading state -->
        <div v-if="loading" class="space-y-3" aria-label="Loading users">
          <div
            v-for="n in 5"
            :key="n"
            class="h-14 animate-pulse rounded-lg border border-[#DCE6DC] bg-[#F4F8F1]"
          />
        </div>

        <!-- Empty states -->
        <div
          v-else-if="!apiConfigured"
          class="rounded-xl border border-dashed border-[#DCE6DC] bg-[#F4F8F1]/60 p-6 text-center sm:p-10"
        >
          <h3 class="text-base font-semibold text-[#0F3D2E]">
            Waiting for User Management API configuration
          </h3>
          <p class="mx-auto mt-1 max-w-md text-sm text-[#6B7280]">
            Once the Laravel endpoints are confirmed and configured, receptionist accounts
            will load here automatically.
          </p>
        </div>

        <div
          v-else-if="!error && visibleUsers.length === 0"
          class="flex min-h-[220px] flex-col items-center justify-center rounded-xl border border-dashed border-[#DCE6DC] bg-[#F4F8F1]/60 p-6 text-center sm:p-8"
        >
          <h3 class="text-lg font-semibold text-[#0F3D2E]">
            {{ hasFilters ? 'No matching users found' : 'No receptionist accounts yet' }}
          </h3>
          <p class="mt-1 text-base text-[#6B7280]">
            {{
              hasFilters
                ? 'Try adjusting your search keywords or status filter.'
                : 'Create a receptionist account to grant access to the staff workspace.'
            }}
          </p>
          <button
            v-if="hasFilters"
            type="button"
            class="mt-4 inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#D1D5DB] bg-white px-4 py-2 text-sm font-semibold text-[#174A3A] transition hover:bg-[#F4F8F1] focus-visible:outline-2 focus-visible:outline-[#174A3A]"
            @click="clearFilters"
          >
            <X class="h-4 w-4" aria-hidden="true" />
            Clear filters
          </button>
        </div>

        <!-- Table -->
        <UserTable
          v-else-if="visibleUsers.length > 0"
          :users="visibleUsers"
          :busy-user-id="busyUserId"
          @view="goToDetails"
          @edit="goToEdit"
          @activate="(user) => openStatusDialog(user, 'activate')"
          @deactivate="(user) => openStatusDialog(user, 'deactivate')"
        />

        <!-- Pagination -->
        <div
          v-if="apiConfigured && !loading && total > 0"
          class="mt-4 flex flex-col items-center gap-3 border-t border-[#DCE6DC] pt-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <p class="text-xs text-[#6B7280]">
            Showing {{ rangeStart }}–{{ rangeEnd }} of {{ total }}
            {{ total === 1 ? 'user' : 'users' }}
          </p>
          <div class="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              :disabled="loading || currentPage <= 1"
              class="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-xs font-semibold text-[#174A3A] transition hover:bg-[#F4F8F1] disabled:cursor-not-allowed disabled:border-[#DCE6DC] disabled:bg-[#F4F8F1] disabled:text-[#6B7280] disabled:opacity-80"
              @click="fetchUsers(currentPage - 1)"
            >
              <ChevronLeft class="h-4 w-4" aria-hidden="true" />
              Previous
            </button>
            <span class="min-w-24 text-center text-xs font-medium text-[#174A3A]">
              Page <span class="font-bold">{{ currentPage }}</span> of {{ lastPage }}
            </span>
            <button
              type="button"
              :disabled="loading || currentPage >= lastPage"
              class="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-xs font-semibold text-[#174A3A] transition hover:bg-[#F4F8F1] disabled:cursor-not-allowed disabled:border-[#DCE6DC] disabled:bg-[#F4F8F1] disabled:text-[#6B7280] disabled:opacity-80"
              @click="fetchUsers(currentPage + 1)"
            >
              Next
              <ChevronRight class="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>

    <UserStatusDialog
      :user="dialogUser"
      :action="dialogAction"
      :submitting="statusSubmitting"
      @cancel="closeStatusDialog"
      @confirm="confirmStatusChange"
    />
  </section>
</template>
