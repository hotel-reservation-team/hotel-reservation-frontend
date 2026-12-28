<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue';
import { ArrowLeft, Info } from 'lucide-vue-next';
import { RouterLink, useRouter } from 'vue-router';
import {
  createUser,
  isUserApiConfigured,
  UserRequestError,
} from '../../../services/userService';
import type { UserValidationErrors } from '../../../types/user';
import RoomTypeNotice from '../../../components/admin/room-types/RoomTypeNotice.vue';
import ReservationToast from '../../../components/reservation/ReservationToast.vue';
import UserForm, {
  type UserFormSubmitValues,
} from '../../../components/admin/users/UserForm.vue';

const router = useRouter();

const apiConfigured = isUserApiConfigured();
const submitting = ref(false);
const error = ref<string | null>(null);
const serverErrors = ref<UserValidationErrors>({});
const toastMessage = ref('');

let redirectTimer: ReturnType<typeof setTimeout> | undefined;

onBeforeUnmount(() => {
  if (redirectTimer) clearTimeout(redirectTimer);
});

async function handleSubmit(values: UserFormSubmitValues): Promise<void> {
  if (submitting.value) return;

  submitting.value = true;
  error.value = null;
  serverErrors.value = {};

  try {
    await createUser({
      name: values.name,
      email: values.email,
      password: values.password ?? '',
      passwordConfirmation: values.passwordConfirmation,
    });

    toastMessage.value = 'User account created successfully.';
    redirectTimer = setTimeout(() => {
      void router.push({ name: 'users', query: { created: '1' } });
    }, 600);
  } catch (err) {
    if (err instanceof UserRequestError) {
      serverErrors.value = err.validationErrors;
      error.value = Object.keys(err.validationErrors).length ? null : err.message;
    } else {
      error.value =
        err instanceof Error ? err.message : 'Failed to create user account.';
    }
  } finally {
    submitting.value = false;
  }
}

function goBack(): void {
  void router.push({ name: 'users' });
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
        <span class="font-medium text-[#426451]">Create</span>
      </nav>

      <header class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div class="min-w-0">
          <p class="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#56806A]">
            User management
          </p>
          <h1 class="mt-1 text-2xl font-semibold tracking-tight text-[#183B30] sm:text-[28px]">
            Create User
          </h1>
          <p class="mt-1 text-sm text-[#6B7280]">
            Register a new receptionist account for the Serey Hotel staff workspace.
          </p>
        </div>

        <RouterLink
          to="/admin/users"
          class="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-lg border border-[#DCE6DC] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#183B30] hover:bg-[#F4F8F1] sm:w-auto"
        >
          <ArrowLeft :size="16" aria-hidden="true" />
          Back to User List
        </RouterLink>
      </header>

      <div
        v-if="!apiConfigured"
        role="status"
        class="flex items-start gap-3 rounded-xl border border-[#E8D7B0] bg-[#FFF9EA] px-4 py-3.5 text-sm text-[#755B22]"
      >
        <Info class="mt-0.5 h-4 w-4 shrink-0 text-[#A17A26]" aria-hidden="true" />
        <p class="text-xs leading-5 text-[#806F4C]">
          The Laravel Create User endpoint is not configured yet. Set
          <code class="rounded bg-white/80 px-1 py-0.5 font-mono text-[11px]">VITE_USERS_ENDPOINT</code>
          and confirm whether the backend requires
          <code class="rounded bg-white/80 px-1 py-0.5 font-mono text-[11px]">password_confirmation</code>
          or an explicit receptionist role field before submitting.
        </p>
      </div>

      <RoomTypeNotice v-if="error" tone="error" :message="error" />

      <UserForm
        mode="create"
        :submitting="submitting"
        :server-errors="serverErrors"
        @submit="handleSubmit"
        @cancel="goBack"
      />
    </div>
  </section>
</template>
