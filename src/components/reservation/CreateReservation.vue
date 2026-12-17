<script setup lang="ts">
import { onUnmounted, ref } from 'vue';
import { ArrowLeft } from 'lucide-vue-next';
import { RouterLink, useRouter } from 'vue-router';
import ReservationForm from './ReservationForm.vue';
import ReservationToast from './ReservationToast.vue';
import { createReservation, type ReservationInput } from '../../composables/useReservations';

const router = useRouter();
const submitting = ref(false);
const toast = ref('');
let navigationTimer: ReturnType<typeof setTimeout> | undefined;
onUnmounted(() => { if (navigationTimer) clearTimeout(navigationTimer); });

function handleSubmit(input: ReservationInput): void {
  submitting.value = true;
  createReservation(input);
  toast.value = 'Reservation created successfully.';
  navigationTimer = setTimeout(() => { void router.push('/admin/reservation'); }, 900);
}
</script>

<template>
  <section class="min-h-full bg-[#F4F8F1] text-[#183B30]">
    <div class="mx-auto max-w-6xl space-y-5">
      <nav aria-label="Breadcrumb" class="text-xs text-[#88948D]">
        <RouterLink to="/admin/dashboard" class="hover:text-[#174A3A]">
          Dashboard
        </RouterLink>
        <span class="mx-2">/</span>
        <RouterLink to="/admin/reservation" class="hover:text-[#174A3A]">
          Reservations
        </RouterLink>
        <span class="mx-2">/</span>
        <span class="font-medium text-[#426451]">Create</span>
      </nav>
      <header class="flex flex-col items-start gap-3">
        <RouterLink
          to="/admin/reservation"
          class="inline-flex items-center gap-2 rounded-lg border border-[#DCE6DC] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#183B30] hover:bg-[#F4F8F1]"
        >
          <ArrowLeft :size="16" />
          Back to Reservations
        </RouterLink>
        <div>
          <p class="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#56806A]">
            Reservation management
          </p>
          <h1 class="mt-1 text-2xl font-semibold tracking-tight text-[#183B30] sm:text-[28px]">
            Create Reservation
          </h1>
          <p class="mt-1 text-sm text-[#6B7280]">
            Add guest and stay details to create a reservation.
          </p>
        </div>
      </header>
      <ReservationForm
        :submitting="submitting"
        @submit="handleSubmit"
        @cancel="router.push('/admin/reservation')"
      />
    </div>
    <ReservationToast :message="toast" @dismiss="toast = ''" />
  </section>
</template>
