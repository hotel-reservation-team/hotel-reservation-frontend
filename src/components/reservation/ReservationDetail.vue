<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue';
import {
  ArrowLeft,
  Ban,
  BedDouble,
  CalendarDays,
  ClipboardList,
  CreditCard,
  Pencil,
  UserRound,
} from 'lucide-vue-next';
import { RouterLink, useRoute } from 'vue-router';
import { cancelReservation, getReservation } from '../../composables/useReservations';
import ReservationConfirmDialog from './ReservationConfirmDialog.vue';
import ReservationStatus from './ReservationStatus.vue';
import ReservationToast from './ReservationToast.vue';

const route = useRoute();
const reservation = computed(() => getReservation(route.params.id));
const confirmationOpen = ref(false);
const toast = ref('');

const nights = computed(() => {
  if (!reservation.value) return 0;

  const checkIn = Date.parse(`${reservation.value.checkIn}T00:00:00Z`);
  const checkOut = Date.parse(`${reservation.value.checkOut}T00:00:00Z`);
  return Math.max(0, Math.round((checkOut - checkIn) / 86_400_000));
});

const nightlyRate = computed(() => {
  if (reservation.value?.nightlyRate) return reservation.value.nightlyRate;
  return nights.value ? (reservation.value?.totalPrice ?? 0) / nights.value : 0;
});

let toastTimer: ReturnType<typeof setTimeout> | undefined;

onUnmounted(() => {
  if (toastTimer) clearTimeout(toastTimer);
});

function formatDate(value: string): string {
  return new Intl.DateTimeFormat(undefined, {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(`${value}T00:00:00`));
}

function formatPrice(value: number): string {
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
}

function confirmCancellation(): void {
  if (!reservation.value) return;

  cancelReservation(reservation.value.id);
  confirmationOpen.value = false;
  toast.value = 'Reservation cancelled successfully.';

  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.value = '';
  }, 4000);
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
        <span class="font-medium text-[#426451]">Reservation Details</span>
      </nav>

      <header class="flex flex-col items-start gap-3">
        <RouterLink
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
            Reservation Details
          </h1>
          <p class="mt-1 text-sm text-[#6B7280]">
            Review the guest, stay, room, and payment information.
          </p>
        </div>
      </header>

      <div
        v-if="!reservation"
        class="rounded-xl border border-dashed border-[#DCE6DC] bg-white px-5 py-14 text-center shadow-sm"
      >
        <ClipboardList :size="32" class="mx-auto text-[#9BAAA0]" />
        <h2 class="mt-3 text-base font-semibold">Reservation not found</h2>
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

      <template v-else>
        <section class="rounded-xl border border-[#E3EBE5] bg-white p-4 shadow-[0_4px_16px_rgba(24,59,48,0.035)] sm:p-6">
          <div class="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p class="text-[11px] font-semibold uppercase tracking-wider text-[#88948D]">
                Reservation ID
              </p>
              <p class="mt-1 font-mono text-xl font-semibold text-[#174A3A]">
                #RES-{{ String(reservation.id).padStart(4, '0') }}
              </p>
            </div>
            <div class="flex flex-wrap items-center gap-3">
              <ReservationStatus :status="reservation.status" />
              <span v-if="reservation.createdAt" class="text-xs text-[#6B7280]">
                Created {{ formatDate(reservation.createdAt) }}
              </span>
            </div>
          </div>

          <div class="mt-5 flex w-full flex-wrap justify-end gap-2 border-t border-[#E7EEE7] pt-4">
            <RouterLink
              :to="`/admin/reservation/${reservation.id}/edit`"
              class="inline-flex items-center gap-2 rounded-lg bg-[#174A3A] px-3.5 py-2 text-sm font-semibold text-white hover:bg-[#103F31]"
            >
              <Pencil :size="15" />
              Edit Reservation
            </RouterLink>
            <button
              type="button"
              :disabled="reservation.status === 'Cancelled'"
              class="inline-flex items-center gap-2 rounded-lg border border-[#FECACA] bg-white px-3.5 py-2 text-sm font-semibold text-[#B42323] hover:bg-[#FEF2F2] disabled:cursor-not-allowed disabled:opacity-50"
              @click="confirmationOpen = true"
            >
              <Ban :size="15" />
              Cancel Reservation
            </button>
          </div>
        </section>

        <div class="grid gap-5 md:grid-cols-2">
          <section class="rounded-xl border border-[#E3EBE5] bg-white p-5 shadow-[0_4px_16px_rgba(24,59,48,0.035)]">
            <div class="flex items-center gap-2">
              <UserRound :size="18" class="text-[#24634B]" />
              <h2 class="font-semibold">Guest Information</h2>
            </div>
            <dl class="mt-4 space-y-3 text-sm">
              <div>
                <dt class="text-xs text-[#88948D]">Full name</dt>
                <dd class="mt-0.5 font-medium">{{ reservation.guestName }}</dd>
              </div>
              <div>
                <dt class="text-xs text-[#88948D]">Email</dt>
                <dd class="mt-0.5 break-all font-medium">{{ reservation.email }}</dd>
              </div>
              <div>
                <dt class="text-xs text-[#88948D]">Phone number</dt>
                <dd class="mt-0.5 font-medium">{{ reservation.phone }}</dd>
              </div>
            </dl>
          </section>

          <section class="rounded-xl border border-[#E3EBE5] bg-white p-5 shadow-[0_4px_16px_rgba(24,59,48,0.035)]">
            <div class="flex items-center gap-2">
              <CalendarDays :size="18" class="text-[#24634B]" />
              <h2 class="font-semibold">Stay Information</h2>
            </div>
            <dl class="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <div>
                <dt class="text-xs text-[#88948D]">Check-in</dt>
                <dd class="mt-0.5 font-medium">{{ formatDate(reservation.checkIn) }}</dd>
              </div>
              <div>
                <dt class="text-xs text-[#88948D]">Check-out</dt>
                <dd class="mt-0.5 font-medium">{{ formatDate(reservation.checkOut) }}</dd>
              </div>
              <div>
                <dt class="text-xs text-[#88948D]">Number of nights</dt>
                <dd class="mt-0.5 font-medium">{{ nights }}</dd>
              </div>
              <div>
                <dt class="text-xs text-[#88948D]">Adults / children</dt>
                <dd class="mt-0.5 font-medium">
                  {{ reservation.adults ?? 1 }} adults ·
                  {{ reservation.children ?? 0 }} children
                </dd>
              </div>
            </dl>
          </section>

          <section class="rounded-xl border border-[#E3EBE5] bg-white p-5 shadow-[0_4px_16px_rgba(24,59,48,0.035)]">
            <div class="flex items-center gap-2">
              <BedDouble :size="18" class="text-[#24634B]" />
              <h2 class="font-semibold">Room Information</h2>
            </div>
            <dl class="mt-4 space-y-3 text-sm">
              <div>
                <dt class="text-xs text-[#88948D]">Room number</dt>
                <dd class="mt-0.5 font-medium">{{ reservation.roomNumber }}</dd>
              </div>
              <div>
                <dt class="text-xs text-[#88948D]">Room type</dt>
                <dd class="mt-0.5 font-medium">{{ reservation.roomType }}</dd>
              </div>
            </dl>
          </section>

          <section class="rounded-xl border border-[#E3EBE5] bg-white p-5 shadow-[0_4px_16px_rgba(24,59,48,0.035)]">
            <div class="flex items-center gap-2">
              <CreditCard :size="18" class="text-[#24634B]" />
              <h2 class="font-semibold">Payment Information</h2>
            </div>
            <dl class="mt-4 space-y-3 text-sm">
              <div class="flex justify-between gap-3">
                <dt class="text-[#6B7280]">Nightly rate</dt>
                <dd class="font-medium">{{ formatPrice(nightlyRate) }}</dd>
              </div>
              <div class="flex justify-between gap-3 border-t border-[#E7EEE7] pt-3">
                <dt class="text-[#6B7280]">Total price</dt>
                <dd class="font-semibold text-[#174A3A]">
                  {{ formatPrice(reservation.totalPrice) }}
                </dd>
              </div>
            </dl>
          </section>

          <section class="rounded-xl border border-[#E3EBE5] bg-white p-5 shadow-[0_4px_16px_rgba(24,59,48,0.035)] md:col-span-2">
            <h2 class="font-semibold">Special Requests</h2>
            <p class="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#6B7280]">
              {{ reservation.specialRequests?.trim() || 'No special requests' }}
            </p>
          </section>
        </div>
      </template>
    </div>

    <ReservationConfirmDialog
      :open="confirmationOpen"
      @cancel="confirmationOpen = false"
      @confirm="confirmCancellation"
    />
    <ReservationToast :message="toast" @dismiss="toast = ''" />
  </section>
</template>
