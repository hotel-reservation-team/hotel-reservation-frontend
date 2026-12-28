<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { ArrowLeft, CircleX } from 'lucide-vue-next';
import { RouterLink, useRouter } from 'vue-router';
import {
  getUserById,
  updateUser,
  UserRequestError,
} from '../../../services/userService';
import type { ManagedUser, UserValidationErrors } from '../../../types/user';
import RoomTypeNotice from '../../../components/admin/room-types/RoomTypeNotice.vue';
import ReservationToast from '../../../components/reservation/ReservationToast.vue';
import UserForm, {
  type UserFormSubmitValues,
} from '../../../components/admin/users/UserForm.vue';

const props = defineProps<{ id: string }>();
const router = useRouter();

const user = ref<ManagedUser | null>(null);
const loading = ref(false);
const submitting = ref(false);
const notFound = ref(false);
const error = ref<string | null>(null);
const serverErrors = ref<UserValidationErrors>({});
const toastMessage = ref('');

let latestRequest = 0;
let redirectTimer: ReturnType<typeof setTimeout> | undefined;

async function loadUser(): Promise<void> {
  const requestId = ++latestRequest;
  loading.value = true;
  error.value = null;
  notFound.value = false;

  try {
    const loaded = await getUserById(props.id);
    if (requestId === latestRequest) user.value = loaded;
  } catch (err) {
    if (requestId !== latestRequest) return;
    user.value = null;
    if (err instanceof UserRequestError && err.status === 404) {
      notFound.value = true;
    } else {
      error.value =
        err instanceof Error ? err.message : 'Failed to load user account.';
    }
  } finally {
    if (requestId === latestRequest) loading.value = false;
  }
}

onMounted(() => {
  void loadUser();
});

watch(() => props.id, () => {
  void loadUser();
});

onBeforeUnmount(() => {
  if (redirectTimer) clearTimeout(redirectTimer);
  latestRequest += 1;
});

async function handleSubmit(values: UserFormSubmitValues): Promise<void> {
  if (submitting.value || !user.value) return;

  submitting.value = true;
  error.value = null;
  serverErrors.value = {};

  try {
    await updateUser(user.value.id, {
      name: values.name,
      email: values.email,
    });

    toastMessage.value = 'User account updated successfully.';
    const targetId = user.value.id;
    redirectTimer = setTimeout(() => {
      void router.push({
        name: 'user-detail',
        params: { id: targetId },
        query: { updated: '1' },
      });
    }, 600);
  } catch (err) {
    if (err instanceof UserRequestError) {
      serverErrors.value = err.validationErrors;
      error.value = Object.keys(err.validationErrors).length ? null : err.message;
    } else {
      error.value =
        err instanceof Error ? err.message : 'Failed to update user account.';
    }
  } finally {
    submitting.value = false;
  }
}

function goBack(): void {
  if (user.value) {
    void router.push({ name: 'user-detail', params: { id: user.value.id } });
  } else {
    void router.push({ name: 'users' });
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
        <span class="font-medium text-[#426451]">Edit</span>
      </nav>

      <header class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div class="min-w-0">
          <p class="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#56806A]">
            User management
          </p>
          <h1 class="mt-1 text-2xl font-semibold tracking-tight text-[#183B30] sm:text-[28px]">
            Edit User
          </h1>
          <p class="mt-1 text-sm text-[#6B7280]">
            {{
              user
                ? `Update name and email details for ${user.name}.`
                : 'Update receptionist account information.'
            }}
          </p>
        </div>

        <button
          type="button"
          class="inline-flex min-h-10 w-full shrink-0 items-center justify-center gap-2 rounded-lg border border-[#DCE6DC] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#183B30] hover:bg-[#F4F8F1] sm:w-auto"
          @click="goBack"
        >
          <ArrowLeft :size="16" aria-hidden="true" />
          <span>{{ user ? 'Back to User Details' : 'Back to User List' }}</span>
        </button>
      </header>

      <div
        v-if="loading"
        class="h-64 animate-pulse rounded-2xl border border-[#DCE6DC] bg-white"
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
          @click="router.push({ name: 'users' })"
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

        <UserForm
          mode="edit"
          :initial-name="user.name"
          :initial-email="user.email"
          :submitting="submitting"
          :server-errors="serverErrors"
          @submit="handleSubmit"
          @cancel="goBack"
        />
      </template>
    </div>
  </section>
</template>
