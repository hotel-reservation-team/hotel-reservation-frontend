<script setup lang="ts">
import { computed, ref } from 'vue';
import { ArrowLeft } from 'lucide-vue-next';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import ReservationForm from './ReservationForm.vue';
import ReservationToast from './ReservationToast.vue';
import { useReservationStore } from '../../stores/reservationStore';
import { ApiRequestError } from '../../services/apiError';
import type { ReservationFormValues } from '../../types/reservation';
import { getReservationPaths } from '../../utils/reservationPaths';

const route = useRoute();
const router = useRouter();
const store = useReservationStore();
const paths = computed(() => getReservationPaths(route.path));

const errorMessage = ref('');
const serverErrors = ref<Record<string, string[]>>({});
const toastMessage = ref('');
const toastVariant = ref<'success' | 'error'>('error');

async function handleSubmit(values: ReservationFormValues): Promise<void> {
  if (store.submitting) return;
  errorMessage.value = '';
  serverErrors.value = {};
  try {
    const created = await store.createReservation(values);
    store.setFlashToast(
      `Reservation ${created.reservationCode || `#${created.id}`} created successfully.`,
      'success'
    );
    await router.push(paths.value.payment(created.id));
  } catch (error) {
    if (error instanceof ApiRequestError) {
      serverErrors.value = error.validationErrors;
      errorMessage.value = error.message;
    } else {
      errorMessage.value =
        error instanceof Error
          ? error.message
          : 'Could not create the reservation. Please try again.';
    }
    toastMessage.value = errorMessage.value;
    toastVariant.value = 'error';
  }
}
</script>

<template>
  <section class="min-h-full bg-[#F4F8F1] text-[#183B30]">
    <div class="mx-auto max-w-6xl space-y-5">
      <nav aria-label="Breadcrumb" class="text-xs text-[#88948D]">
        <RouterLink :to="paths.dashboard" class="hover:text-[#174A3A]">
          Dashboard
        </RouterLink>
        <span class="mx-2">/</span>
        <RouterLink :to="paths.list" class="hover:text-[#174A3A]">
          Reservations
        </RouterLink>
        <span class="mx-2">/</span>
        <span class="font-medium text-[#426451]">Create</span>
      </nav>

      <header class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div>
          <p class="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#56806A]">
            Reservation management
          </p>
          <h1 class="mt-1 text-2xl font-semibold tracking-tight text-[#183B30] sm:text-[28px]">
            Create Reservation
          </h1>
          <p class="mt-1 text-sm text-[#6B7280]">
            Add guest and stay details to create a reservation. Initial status will be set to pending / unpaid by the server.
          </p>
        </div>
        <RouterLink
          :to="paths.list"
          class="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-lg border border-[#DCE6DC] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#183B30] transition hover:bg-[#F4F8F1] sm:w-auto"
        >
          <ArrowLeft :size="16" />
          Back to Reservations
        </RouterLink>
      </header>

      <p
        v-if="errorMessage"
        role="alert"
        class="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]"
      >
        {{ errorMessage }}
      </p>

      <ReservationForm
        :submitting="store.submitting"
        :server-errors="serverErrors"
        @submit="handleSubmit"
        @cancel="router.push(paths.list)"
      />
    </div>

    <ReservationToast
      :message="toastMessage"
      :variant="toastVariant"
      @dismiss="toastMessage = ''"
    />
  </section>
</template>
