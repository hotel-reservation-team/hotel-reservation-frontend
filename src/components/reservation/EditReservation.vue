<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { ArrowLeft } from 'lucide-vue-next';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import ReservationForm from './ReservationForm.vue';
import ReservationToast from './ReservationToast.vue';
import { useReservationStore } from '../../stores/reservationStore';
import { ApiRequestError } from '../../services/apiError';
import type { Reservation, ReservationFormValues } from '../../types/reservation';
import { getReservationPaths } from '../../utils/reservationPaths';

const route = useRoute();
const router = useRouter();
const store = useReservationStore();
const paths = computed(() => getReservationPaths(route.path));

const reservation = ref<Reservation | null>(null);
const loading = ref(true);
const loadError = ref('');
const errorMessage = ref('');
const serverErrors = ref<Record<string, string[]>>({});
const toastMessage = ref('');
const toastVariant = ref<'success' | 'error' | 'info'>('success');

onMounted(async () => {
  const loaded = await store.fetchReservationById(route.params.id);
  reservation.value = loaded;
  if (!loaded) {
    loadError.value = store.detailError || 'Could not load this reservation.';
  }
  loading.value = false;
});

async function handleSubmit(values: ReservationFormValues): Promise<void> {
  if (!reservation.value || store.submitting) return;
  errorMessage.value = '';
  serverErrors.value = {};
  try {
    const result = await store.updateReservation(
      reservation.value.id,
      values,
      reservation.value
    );
    if (!result.changed) {
      store.setFlashToast('No changes were made to the reservation.', 'info');
      await router.push(paths.value.detail(reservation.value.id));
      return;
    }
    await store.fetchReservationById(result.reservation.id);
    store.setFlashToast('Reservation updated successfully.', 'success');
    await router.push(paths.value.detail(result.reservation.id));
  } catch (error) {
    if (error instanceof ApiRequestError) {
      serverErrors.value = error.validationErrors;
      errorMessage.value = error.message;
    } else {
      errorMessage.value =
        error instanceof Error
          ? error.message
          : 'Could not update the reservation. Please try again.';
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
        <span class="font-medium text-[#426451]">Edit</span>
      </nav>

      <header class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div>
          <p class="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#56806A]">
            Reservation management
          </p>
          <h1 class="mt-1 text-2xl font-semibold tracking-tight sm:text-[28px]">
            Edit Reservation
          </h1>
          <p class="mt-1 text-sm text-[#6B7280]">
            Update guest, stay, and room information. Only modified fields will be submitted.
          </p>
        </div>
        <RouterLink
          v-if="reservation"
          :to="paths.detail(reservation.id)"
          class="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-lg border border-[#DCE6DC] bg-white px-3.5 py-2.5 text-sm font-semibold transition hover:bg-[#F4F8F1] sm:w-auto"
        >
          <ArrowLeft :size="16" />
          Back to Reservation Details
        </RouterLink>
        <RouterLink
          v-else
          :to="paths.list"
          class="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-lg border border-[#DCE6DC] bg-white px-3.5 py-2.5 text-sm font-semibold transition hover:bg-[#F4F8F1] sm:w-auto"
        >
          <ArrowLeft :size="16" />
          Back to Reservations
        </RouterLink>
      </header>

      <div
        v-if="loading"
        class="rounded-xl border border-[#E3EBE5] bg-white p-8 text-center text-sm text-[#6B7280]"
        aria-live="polite"
      >
        Loading reservation...
      </div>
      <div
        v-else-if="!reservation"
        class="rounded-xl border border-dashed border-[#DCE6DC] bg-white px-5 py-14 text-center shadow-sm"
      >
        <h2 class="text-base font-semibold">Reservation not found</h2>
        <p class="mt-1 text-sm text-[#6B7280]">
          {{ loadError || 'It may not exist or the link may be incorrect.' }}
        </p>
        <RouterLink
          :to="paths.list"
          class="mt-4 inline-flex rounded-lg bg-[#174A3A] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#103F31]"
        >
          Return to reservations
        </RouterLink>
      </div>
      <div
        v-else-if="reservation.status === 'cancelled'"
        class="rounded-xl border border-[#FECACA] bg-white px-5 py-12 text-center shadow-sm"
      >
        <h2 class="text-base font-semibold text-[#991B1B]">
          Cancelled reservations cannot be edited
        </h2>
        <p class="mt-1 text-sm text-[#6B7280]">
          Return to the reservation details to view its history.
        </p>
        <RouterLink
          :to="paths.detail(reservation.id)"
          class="mt-4 inline-flex rounded-lg bg-[#174A3A] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#103F31]"
        >
          View Reservation Details
        </RouterLink>
      </div>
      <template v-else>
        <p
          v-if="errorMessage"
          role="alert"
          class="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]"
        >
          {{ errorMessage }}
        </p>
        <ReservationForm
          :key="reservation.id"
          :reservation="reservation"
          :submitting="store.submitting"
          :server-errors="serverErrors"
          submit-label="Save Changes"
          @submit="handleSubmit"
          @cancel="router.push(paths.detail(reservation.id))"
        />
      </template>
    </div>

    <ReservationToast
      :message="toastMessage"
      :variant="toastVariant"
      @dismiss="toastMessage = ''"
    />
  </section>
</template>
