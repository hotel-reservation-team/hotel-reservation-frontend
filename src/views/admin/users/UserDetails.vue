<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import {
  ArrowLeft,
  CalendarClock,
  CalendarDays,
  CircleX,
  LoaderCircle,
  Mail,
  Pencil,
  Shield,
  UserCheck,
  UserX,
} from 'lucide-vue-next';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import {
  activateUser,
  deactivateUser,
  getUserById,
  UserRequestError,
} from '../../../services/userService';
import type { ManagedUser } from '../../../types/user';
import RoomTypeNotice from '../../../components/admin/room-types/RoomTypeNotice.vue';
import ReservationToast from '../../../components/reservation/ReservationToast.vue';
import UserStatusBadge from '../../../components/admin/users/UserStatusBadge.vue';
import UserStatusDialog from '../../../components/admin/users/UserStatusDialog.vue';

const props = defineProps<{ id: string }>();
const route = useRoute();
const router = useRouter();

const user = ref<ManagedUser | null>(null);
const loading = ref(false);
const error = ref<string | null>(null);
const notFound = ref(false);
const toastMessage = ref('');

const dialogOpen = ref(false);
const statusSubmitting = ref(false);

let latestRequest = 0;
let toastTimer: ReturnType<typeof setTimeout> | undefined;

const statusAction = computed<'activate' | 'deactivate'>(() =>
  user.value?.status === 'inactive' ? 'activate' : 'deactivate'
);

const initials = computed(() =>
  (user.value?.name || 'U')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
);

function showToast(message: string): void {
  toastMessage.value = message;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastMessage.value = '';
  }, 4000);
}

function formatDateTime(value: string | undefined): string {
  if (!value) return '—';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(parsed);
}

function formatRole(role: string): string {
  if (!role || role === '—') return '—';
  return role
    .replaceAll('_', ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

async function loadUser(): Promise<void> {
  const requestId = ++latestRequest;
  loading.value = true;
  error.value = null;
  notFound.value = false;

  try {
    const loaded = await getUserById(props.id);
    if (requestId === latestRequest) {
      user.value = loaded;
    }
  } catch (err) {
    if (requestId !== latestRequest) return;
    user.value = null;
    if (err instanceof UserRequestError && err.status === 404) {
      notFound.value = true;
    } else {
      error.value =
        err instanceof Error ? err.message : 'Failed to load user details.';
    }
  } finally {
    if (requestId === latestRequest) loading.value = false;
  }
}

onMounted(() => {
  if (route.query.updated === '1') {
    showToast('User account updated successfully.');
    void router.replace({ name: 'user-detail', params: { id: props.id } });
  }
  void loadUser();
});

watch(() => props.id, () => {
  void loadUser();
});

onBeforeUnmount(() => {
  if (toastTimer) clearTimeout(toastTimer);
  latestRequest += 1;
});

function goBack(): void {
  void router.push({ name: 'users' });
}

function goToEdit(): void {
  if (!user.value) return;
  void router.push({ name: 'user-edit', params: { id: user.value.id } });
}

function openStatusDialog(): void {
  if (!user.value || statusSubmitting.value) return;
  error.value = null;
  dialogOpen.value = true;
}

function closeStatusDialog(): void {
  if (statusSubmitting.value) return;
  dialogOpen.value = false;
}

async function confirmStatusChange(): Promise<void> {
  if (!user.value || statusSubmitting.value) return;

  const target = user.value;
  const action = statusAction.value;
  statusSubmitting.value = true;
  error.value = null;

  try {
    const updated =
      action === 'activate'
        ? await activateUser(target.id)
        : await deactivateUser(target.id);

    dialogOpen.value = false;
    showToast(
      action === 'activate'
        ? `${target.name} has been activated.`
        : `${target.name} has been deactivated.`
    );

    if (updated) {
      user.value = updated;
    } else {
      await loadUser();
    }
  } catch (err) {
    dialogOpen.value = false;
    error.value =
      err instanceof Error
        ? err.message
        : `Failed to ${action} user account.`;
  } finally {
    statusSubmitting.value = false;
  }
}
</script>

<template>
  <section class="min-h-full bg-[#F4F8F1] text-[#183B30]">
    <ReservationToast :message="toastMessage" @dismiss="toastMessage = ''" />

    <div class="mx-auto max-w-6xl space-y-5">
      <nav aria-label="Breadcrumb" class="flex flex-wrap items-center gap-y-1 text-xs text-[#88948D]">
        <RouterLink to="/admin/dashboard" class="hover:text-[#174A3A]">
          Dashboard
        </RouterLink>
        <span class="mx-2">/</span>
        <RouterLink to="/admin/users" class="hover:text-[#174A3A]">
          User Management
        </RouterLink>
        <span class="mx-2">/</span>
        <span class="font-medium text-[#426451]">Details</span>
      </nav>

      <header class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div class="min-w-0">
          <p class="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#56806A]">
            User management
          </p>
          <h1 class="mt-1 break-words text-2xl font-semibold tracking-tight text-[#183B30] sm:text-[28px]">
            {{ user ? user.name : 'User Details' }}
          </h1>
          <p class="mt-1 text-sm text-[#6B7280]">
            Receptionist profile, role assignment, and account access status.
          </p>
        </div>

        <div class="flex flex-col gap-2 sm:flex-row sm:items-center">
          <button
            type="button"
            class="inline-flex min-h-10 w-full shrink-0 items-center justify-center gap-2 rounded-lg border border-[#DCE6DC] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#183B30] hover:bg-[#F4F8F1] sm:w-auto"
            @click="goBack"
          >
            <ArrowLeft :size="16" aria-hidden="true" />
            <span>Back to User List</span>
          </button>

          <button
            v-if="user"
            type="button"
            class="inline-flex min-h-10 w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-[#174A3A] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0F3D2E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#174A3A] sm:w-auto"
            @click="goToEdit"
          >
            <Pencil class="h-4 w-4" aria-hidden="true" />
            <span>Edit User</span>
          </button>
        </div>
      </header>

      <div
        v-if="loading"
        class="h-80 animate-pulse rounded-2xl border border-[#DCE6DC] bg-white"
        aria-label="Loading user details"
      />

      <div
        v-else-if="notFound"
        class="rounded-2xl border border-[#DCE6DC] bg-white p-10 text-center shadow-sm"
      >
        <CircleX class="mx-auto h-9 w-9 text-[#6B7280]" aria-hidden="true" />
        <h2 class="mt-3 text-base font-semibold text-[#0F3D2E]">
          User account not found
        </h2>
        <p class="mt-1 text-sm text-[#6B7280]">
          This receptionist account could not be found or is no longer available.
        </p>
        <button
          type="button"
          class="mt-4 inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#D1D5DB] bg-white px-4 py-2 text-sm font-semibold text-[#174A3A] transition hover:bg-[#F4F8F1] focus-visible:outline-2 focus-visible:outline-[#174A3A]"
          @click="goBack"
        >
          <ArrowLeft class="h-4 w-4" aria-hidden="true" />
          Back to User List
        </button>
      </div>

      <RoomTypeNotice v-else-if="error && !user" tone="error" :message="error">
        <template #action>
          <button
            type="button"
            class="rounded-md px-2 py-1 text-xs font-semibold text-[#991B1B] underline underline-offset-2 hover:bg-white/70 focus-visible:outline-2 focus-visible:outline-[#991B1B]"
            @click="loadUser"
          >
            Retry
          </button>
        </template>
      </RoomTypeNotice>

      <template v-else-if="user">
        <RoomTypeNotice v-if="error" tone="error" :message="error" />

        <div class="rounded-xl border border-[#E3EBE5] bg-white p-4 shadow-[0_4px_16px_rgba(24,59,48,0.035)] sm:p-6">
          <!-- Profile Header -->
          <div class="flex flex-col gap-4 border-b border-[#DCE6DC] pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div class="flex min-w-0 items-center gap-4">
              <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#E5EEE7] text-base font-bold text-[#174A3A] ring-1 ring-inset ring-[#D6E5DA] sm:h-14 sm:w-14 sm:text-lg">
                {{ initials }}
              </span>
              <div class="min-w-0">
                <div class="flex flex-wrap items-center gap-2.5">
                  <h2 class="break-words text-lg font-bold text-[#0F3D2E] sm:text-xl">
                    {{ user.name }}
                  </h2>
                  <UserStatusBadge :status="user.status" />
                </div>
                <p class="mt-0.5 break-all text-sm text-[#6B7280]">
                  {{ user.email || '—' }}
                </p>
              </div>
            </div>

            <button
              type="button"
              :disabled="statusSubmitting"
              class="inline-flex min-h-10 w-full shrink-0 items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              :class="
                user.status === 'inactive'
                  ? 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534] hover:bg-[#DCFCE7] focus-visible:outline-[#166534]'
                  : 'border-[#FECACA] bg-[#FEF2F2] text-[#991B1B] hover:bg-[#FEE2E2] focus-visible:outline-[#991B1B]'
              "
              @click="openStatusDialog"
            >
              <LoaderCircle
                v-if="statusSubmitting"
                class="h-4 w-4 animate-spin"
                aria-hidden="true"
              />
              <UserCheck
                v-else-if="user.status === 'inactive'"
                class="h-4 w-4"
                aria-hidden="true"
              />
              <UserX v-else class="h-4 w-4" aria-hidden="true" />
              <span>
                {{
                  user.status === 'inactive'
                    ? 'Activate Account'
                    : 'Deactivate Account'
                }}
              </span>
            </button>
          </div>

          <!-- Account Details -->
          <dl class="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div class="rounded-xl border border-[#DCE6DC] bg-[#F4F8F1]/60 p-4">
              <dt class="text-xs font-medium text-[#6B7280]">
                User Name
              </dt>
              <dd class="mt-1.5 break-words text-sm font-semibold text-[#0F3D2E]">
                {{ user.name }}
              </dd>
            </div>

            <div class="rounded-xl border border-[#DCE6DC] bg-[#F4F8F1]/60 p-4">
              <dt class="flex items-center gap-1.5 text-xs font-medium text-[#6B7280]">
                <Mail class="h-3.5 w-3.5" aria-hidden="true" />
                Email Address
              </dt>
              <dd class="mt-1.5 break-all text-sm font-semibold text-[#0F3D2E]">
                {{ user.email || '—' }}
              </dd>
            </div>

            <div class="rounded-xl border border-[#DCE6DC] bg-[#F4F8F1]/60 p-4">
              <dt class="flex items-center gap-1.5 text-xs font-medium text-[#6B7280]">
                <Shield class="h-3.5 w-3.5" aria-hidden="true" />
                Role
              </dt>
              <dd class="mt-1.5 text-sm font-semibold text-[#0F3D2E]">
                {{ formatRole(user.role) }}
              </dd>
            </div>

            <div class="rounded-xl border border-[#DCE6DC] bg-[#F4F8F1]/60 p-4">
              <dt class="text-xs font-medium text-[#6B7280]">Account Status</dt>
              <dd class="mt-1.5">
                <UserStatusBadge :status="user.status" />
              </dd>
            </div>

            <div class="rounded-xl border border-[#DCE6DC] bg-[#F4F8F1]/60 p-4">
              <dt class="flex items-center gap-1.5 text-xs font-medium text-[#6B7280]">
                <CalendarDays class="h-3.5 w-3.5" aria-hidden="true" />
                Created Date
              </dt>
              <dd class="mt-1.5 text-sm font-semibold text-[#0F3D2E]">
                {{ formatDateTime(user.createdAt) }}
              </dd>
            </div>

            <div
              v-if="user.updatedAt"
              class="rounded-xl border border-[#DCE6DC] bg-[#F4F8F1]/60 p-4"
            >
              <dt class="flex items-center gap-1.5 text-xs font-medium text-[#6B7280]">
                <CalendarClock class="h-3.5 w-3.5" aria-hidden="true" />
                Updated Date
              </dt>
              <dd class="mt-1.5 text-sm font-semibold text-[#0F3D2E]">
                {{ formatDateTime(user.updatedAt) }}
              </dd>
            </div>
          </dl>
        </div>
      </template>
    </div>

    <UserStatusDialog
      :user="dialogOpen ? user : null"
      :action="statusAction"
      :submitting="statusSubmitting"
      @cancel="closeStatusDialog"
      @confirm="confirmStatusChange"
    />
  </section>
</template>
