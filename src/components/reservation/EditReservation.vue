<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue';
import { ArrowLeft } from 'lucide-vue-next';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import ReservationForm from './ReservationForm.vue';
import ReservationToast from './ReservationToast.vue';
import { getReservation, updateReservation, type ReservationInput } from '../../composables/useReservations';

const route = useRoute();
const router = useRouter();
const reservation = computed(() => getReservation(route.params.id));
const submitting = ref(false);
const toast = ref('');
let navigationTimer: ReturnType<typeof setTimeout> | undefined;
onUnmounted(() => { if (navigationTimer) clearTimeout(navigationTimer); });

function handleSubmit(input: ReservationInput): void {
  if (!reservation.value) return;
  submitting.value = true;
  const updated = updateReservation(reservation.value.id, input);
  if (!updated) {
    submitting.value = false;
    return;
  }
  toast.value = 'Reservation updated successfully.';
  navigationTimer = setTimeout(() => { void router.push(`/admin/reservation/${updated.id}`); }, 900);
}
</script>

<template>
  <section class="min-h-full bg-[#F4F8F1] text-[#183B30]">
    <div class="mx-auto max-w-6xl space-y-5">
      <nav aria-label="Breadcrumb" class="text-xs text-[#88948D]">
        <RouterLink to="/admin/dashboard" class="hover:text-[#174A3A]">Dashboard</RouterLink>
        <span class="mx-2">/</span>
        <RouterLink to="/admin/reservation" class="hover:text-[#174A3A]">Reservations</RouterLink>
        <span class="mx-2">/</span>
        <span class="font-medium text-[#426451]">Edit</span>
      </nav>
      <header class="flex flex-col items-start gap-3">
        <RouterLink
          v-if="reservation"
          :to="`/admin/reservation/${reservation.id}`"
          class="inline-flex items-center gap-2 rounded-lg border border-[#DCE6DC] bg-white px-3.5 py-2.5 text-sm font-semibold hover:bg-[#F4F8F1]"
        >
          <ArrowLeft :size="16" />
          Back to Reservation Details
        </RouterLink>
        <RouterLink
          v-else
          to="/admin/reservation"
          class="inline-flex items-center gap-2 rounded-lg border border-[#DCE6DC] bg-white px-3.5 py-2.5 text-sm font-semibold hover:bg-[#F4F8F1]"
        >
          <ArrowLeft :size="16" />
          Back to Reservations
        </RouterLink>
        <div>
          <p class="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#56806A]">
            Reservation management
          </p>
          <h1 class="mt-1 text-2xl font-semibold tracking-tight sm:text-[28px]">
            Edit Reservation
          </h1>
          <p class="mt-1 text-sm text-[#6B7280]">
            Update the guest, stay, and room information.
          </p>
        </div>
      </header>

      <div
        v-if="!reservation"
        class="rounded-xl border border-dashed border-[#DCE6DC] bg-white px-5 py-14 text-center shadow-sm"
      >
        <h2 class="text-base font-semibold">Reservation not found</h2>
        <p class="mt-1 text-sm text-[#6B7280]">
          It may have been removed or the link may be incorrect.
        </p>
        <RouterLink
          to="/admin/reservation"
          class="mt-4 inline-flex rounded-lg bg-[#174A3A] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#103F31]"
        >
          Return to reservations
        </RouterLink>
      </div>
      <ReservationForm
        v-else
        :key="reservation.id"
        :reservation="reservation"
        :submitting="submitting"
        submit-label="Save Changes"
        @submit="handleSubmit"
        @cancel="router.push(`/admin/reservation/${reservation.id}`)"
      />
    </div>
    <ReservationToast :message="toast" @dismiss="toast = ''" />
  </section>
</template>
