<script setup lang="ts">
import { computed, ref } from 'vue';
import { AlertCircle, BedDouble, CalendarDays, Check, CheckCircle2, CircleDollarSign, ClipboardCheck, LoaderCircle, Search, UserRound, X } from 'lucide-vue-next';
import IdentityVerification from '../../components/admin/check-in/IdentityVerification.vue';
import { reservationService, type CheckInResult } from '../../services/reservationService';
import type { Reservation } from '../../types/reservation';

const searchCode = ref('');
const loadedReservationCode = ref('');
const reservation = ref<Reservation | null>(null);
const searching = ref(false);
const submitting = ref(false);
const identityVerified = ref(false);
const errorMessage = ref('');
const notFound = ref(false);
const result = ref<CheckInResult | null>(null);

const paymentSatisfied = computed(() => {
  if (!reservation.value) return false;
  return reservation.value.paymentStatus?.trim().toLowerCase() === 'paid' ||
    (typeof reservation.value.depositDue === 'number' && typeof reservation.value.remainingAmount === 'number' &&
      reservation.value.depositDue <= 0 && reservation.value.remainingAmount <= 0);
});
const statusEligible = computed(() => reservation.value?.status === 'confirmed');
const canCheckIn = computed(() => !!reservation.value && statusEligible.value && paymentSatisfied.value && identityVerified.value && !submitting.value && !result.value);

async function searchReservation(): Promise<void> {
  if (searching.value || submitting.value || reservation.value) return;
  const requestedCode = searchCode.value.trim();
  if (!requestedCode) return;
  searching.value = true;
  reservation.value = null;
  loadedReservationCode.value = '';
  result.value = null;
  errorMessage.value = '';
  notFound.value = false;
  identityVerified.value = false;
  try {
    reservation.value = await reservationService.lookupByCode(requestedCode);
    loadedReservationCode.value = requestedCode;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to search reservations. Please try again.';
    if (/not found/i.test(message)) notFound.value = true;
    else errorMessage.value = message;
  } finally {
    searching.value = false;
  }
}

function clearSearch(): void {
  searchCode.value = '';
  loadedReservationCode.value = '';
  reservation.value = null;
  result.value = null;
  errorMessage.value = '';
  notFound.value = false;
  identityVerified.value = false;
}

async function confirmCheckIn(): Promise<void> {
  if (!canCheckIn.value || !reservation.value || !loadedReservationCode.value) return;
  submitting.value = true;
  errorMessage.value = '';
  try {
    const response = await reservationService.checkIn(loadedReservationCode.value, identityVerified.value);
    result.value = response;
    reservation.value = {
      ...reservation.value,
      status: (response.reservationStatus || 'checked_in') as Reservation['status'],
    };
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Check-in could not be completed. Please try again.';
  } finally {
    submitting.value = false;
  }
}

function formatDate(value?: string): string {
  if (!value) return '—';
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}
function formatStatus(value: string): string {
  return value.replaceAll('_', ' ').replace(/^./, (letter) => letter.toUpperCase());
}
function formatDateTime(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}
function formatMoney(value?: number): string {
  if (value === undefined || value === null) return '—';
  return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(value);
}
</script>

<template>
  <section class="min-h-full bg-[#F4F8F1] text-[#183B30]">
    <div class="w-full min-w-0 max-w-[1100px] space-y-6 lg:ml-2">
      <header class="flex items-start gap-3">
        <span class="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EAF2EB] text-[#174A3A]"><ClipboardCheck :size="22" /></span>
        <div class="min-w-0"><h1 class="text-2xl font-bold tracking-tight text-[#0F3D2E] sm:text-3xl">Check-in</h1><p class="mt-1 text-sm text-[#6B7280]">Find a reservation, review the stay, and process the guest’s arrival.</p></div>
      </header>

      <section class="rounded-xl border border-[#DCE6DC] bg-white p-4 shadow-[0_4px_16px_rgba(24,59,48,0.035)] sm:p-6" aria-labelledby="reservation-search-title">
        <h2 id="reservation-search-title" class="font-semibold text-[#0F3D2E]">Find reservation</h2>
        <form class="mt-4 flex flex-col gap-3 sm:flex-row" @submit.prevent="searchReservation">
          <label class="sr-only" for="reservation-code">Reservation code</label>
          <div class="relative min-w-0 flex-1"><Search :size="18" class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#6B7280]" /><input id="reservation-code" v-model="searchCode" :disabled="searching || submitting || !!reservation" autocomplete="off" placeholder="Enter reservation code" class="h-11 w-full rounded-lg border border-[#D1D5DB] bg-white pl-10 pr-3 text-sm outline-none focus:border-[#174A3A] focus:ring-2 focus:ring-[#174A3A]/15 disabled:cursor-not-allowed disabled:bg-[#F8FAF7] disabled:text-[#6B7280]" /></div>
          <div class="flex gap-2"><button type="submit" :disabled="searching || submitting || !!reservation || !searchCode.trim()" class="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-[#174A3A] px-5 text-sm font-semibold text-white hover:bg-[#0F3D2E] disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none"> <LoaderCircle v-if="searching" :size="17" class="animate-spin" /><Search v-else :size="17" />{{ searching ? 'Searching…' : 'Search' }}</button><button v-if="searchCode || reservation || errorMessage || notFound" type="button" :disabled="searching || submitting" class="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-[#DCE6DC] px-4 text-sm font-medium text-[#426451] hover:bg-[#F4F8F1] disabled:cursor-not-allowed disabled:opacity-60" @click="clearSearch"><X :size="16" />Clear</button></div>
        </form>
      </section>

      <div v-if="notFound" role="status" class="flex items-start gap-3 rounded-xl border border-[#DCE6DC] bg-white p-4 text-sm text-[#426451]"><Search :size="18" class="mt-0.5 shrink-0" /><p>No reservation was found for that code. Check the code and try again.</p></div>
      <div v-if="errorMessage" role="alert" class="flex items-start gap-3 rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-4 text-sm text-[#991B1B]"><AlertCircle :size="18" class="mt-0.5 shrink-0" /><p>{{ errorMessage }}</p></div>
      <div v-if="searching" role="status" class="flex items-center justify-center gap-3 rounded-xl border border-[#DCE6DC] bg-white p-10 text-sm text-[#6B7280]"><LoaderCircle :size="20" class="animate-spin text-[#174A3A]" />Looking up reservation…</div>

      <template v-if="reservation">
        <div v-if="result" role="status" class="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-4 text-[#166534]">
          <div class="flex items-start gap-3"><CheckCircle2 :size="21" class="mt-0.5 shrink-0 text-[#16A34A]" /><div><p class="font-semibold">Check-in completed</p><p class="mt-1 text-sm">Reservation {{ reservation.reservationCode }} is now {{ formatStatus(result.reservationStatus) }}.</p><p class="mt-1 text-sm">Room status: {{ formatStatus(result.roomStatus) }}</p><p v-if="result.checkedInAt" class="mt-1 text-sm">Checked in at {{ formatDateTime(result.checkedInAt) }}</p></div></div>
        </div>

        <section class="rounded-xl border border-[#DCE6DC] bg-white p-4 shadow-[0_4px_16px_rgba(24,59,48,0.035)] sm:p-6">
          <div class="flex flex-col gap-3 border-b border-[#E7EEE7] pb-4 sm:flex-row sm:items-center sm:justify-between"><div><p class="text-xs font-semibold uppercase tracking-wide text-[#6B7280]">Reservation</p><h2 class="mt-1 text-xl font-bold text-[#0F3D2E]">{{ reservation.reservationCode }}</h2></div><span class="inline-flex w-fit rounded-full bg-[#EFF5F0] px-3 py-1 text-xs font-semibold text-[#174A3A]">{{ formatStatus(reservation.status) }}</span></div>
          <div class="mt-5 grid gap-5 md:grid-cols-2">
            <article class="rounded-lg border border-[#E7EEE7] p-4"><h3 class="flex items-center gap-2 text-sm font-semibold text-[#174A3A]"><UserRound :size="17" />Guest information</h3><dl class="mt-4 grid gap-3 text-sm"><div><dt class="text-xs text-[#6B7280]">Name</dt><dd class="mt-0.5 font-medium">{{ reservation.guestName }}</dd></div><div><dt class="text-xs text-[#6B7280]">Email</dt><dd class="mt-0.5 break-all font-medium">{{ reservation.email || '—' }}</dd></div><div><dt class="text-xs text-[#6B7280]">Phone</dt><dd class="mt-0.5 font-medium">{{ reservation.phone || '—' }}</dd></div><div class="grid grid-cols-2 gap-3"><div><dt class="text-xs text-[#6B7280]">Adults</dt><dd class="mt-0.5 font-medium">{{ reservation.adults ?? '—' }}</dd></div><div><dt class="text-xs text-[#6B7280]">Children</dt><dd class="mt-0.5 font-medium">{{ reservation.children ?? '—' }}</dd></div></div></dl></article>
            <article class="rounded-lg border border-[#E7EEE7] p-4"><h3 class="flex items-center gap-2 text-sm font-semibold text-[#174A3A]"><BedDouble :size="17" />Room and stay</h3><dl class="mt-4 grid grid-cols-2 gap-3 text-sm"><div><dt class="text-xs text-[#6B7280]">Room number</dt><dd class="mt-0.5 font-medium">{{ reservation.roomNumber }}</dd></div><div><dt class="text-xs text-[#6B7280]">Room type</dt><dd class="mt-0.5 font-medium">{{ reservation.roomType }}</dd></div><div><dt class="flex items-center gap-1 text-xs text-[#6B7280]"><CalendarDays :size="13" />Check-in</dt><dd class="mt-0.5 font-medium">{{ formatDate(reservation.checkIn) }}</dd></div><div><dt class="flex items-center gap-1 text-xs text-[#6B7280]"><CalendarDays :size="13" />Check-out</dt><dd class="mt-0.5 font-medium">{{ formatDate(reservation.checkOut) }}</dd></div></dl><div v-if="reservation.specialRequests?.trim()" class="mt-4 border-t border-[#E7EEE7] pt-3"><p class="text-xs text-[#6B7280]">Special requests</p><p class="mt-1 whitespace-pre-wrap text-sm">{{ reservation.specialRequests }}</p></div></article>
            <article class="rounded-lg border p-4 md:col-span-2" :class="paymentSatisfied ? 'border-[#DCE6DC]' : 'border-[#FECACA] bg-[#FEF2F2]/50'"><h3 class="flex items-center gap-2 text-sm font-semibold text-[#174A3A]"><CircleDollarSign :size="17" />Payment information</h3><dl class="mt-4 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4"><div><dt class="text-xs text-[#6B7280]">Total price</dt><dd class="mt-0.5 font-semibold">{{ formatMoney(reservation.totalPrice) }}</dd></div><div><dt class="text-xs text-[#6B7280]">Deposit amount</dt><dd class="mt-0.5 font-medium">{{ formatMoney(reservation.depositAmount) }}</dd></div><div><dt class="text-xs text-[#6B7280]">Deposit due</dt><dd class="mt-0.5 font-medium">{{ formatMoney(reservation.depositDue) }}</dd></div><div><dt class="text-xs text-[#6B7280]">Remaining amount</dt><dd class="mt-0.5 font-medium">{{ formatMoney(reservation.remainingAmount) }}</dd></div></dl><p class="mt-4 text-sm" :class="paymentSatisfied ? 'text-[#166534]' : 'font-medium text-[#991B1B]'">Payment status: {{ reservation.paymentStatus || 'Unknown' }}<template v-if="!paymentSatisfied"> · Outstanding payment requirements must be resolved before check-in.</template></p></article>
          </div>
        </section>

        <section v-if="reservation.payments?.length" class="rounded-xl border border-[#DCE6DC] bg-white p-4 shadow-[0_4px_16px_rgba(24,59,48,0.035)] sm:p-6"><h2 class="font-semibold text-[#0F3D2E]">Payment history</h2><div class="mt-3 overflow-x-auto"><table class="w-full min-w-[720px] text-left text-sm"><thead class="border-b border-[#E7EEE7] text-xs text-[#6B7280]"><tr><th class="py-2 pr-3">Type</th><th class="py-2 pr-3">Amount</th><th class="py-2 pr-3">Method</th><th class="py-2 pr-3">Reference</th><th class="py-2 pr-3">Date</th><th class="py-2">Recorded by</th></tr></thead><tbody class="divide-y divide-[#EEF2EE]"><tr v-for="(payment, index) in reservation.payments" :key="`${payment.paidAt}-${index}`"><td class="py-3 pr-3">{{ payment.type }}</td><td class="py-3 pr-3">{{ formatMoney(payment.amount) }}</td><td class="py-3 pr-3">{{ payment.method || '—' }}</td><td class="py-3 pr-3">{{ payment.transactionReference || '—' }}</td><td class="py-3 pr-3">{{ formatDateTime(payment.paidAt) || '—' }}</td><td class="py-3">{{ payment.adminName || '—' }}</td></tr></tbody></table></div></section>

        <IdentityVerification v-model="identityVerified" />
        <section class="rounded-xl border border-[#DCE6DC] bg-white p-4 shadow-[0_4px_16px_rgba(24,59,48,0.035)] sm:p-6"><div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><h2 class="font-semibold text-[#0F3D2E]">Confirm guest arrival</h2><p v-if="!result && !statusEligible" class="mt-1 text-sm text-[#991B1B]">This reservation’s {{ formatStatus(reservation.status) }} status is not eligible for check-in.</p><p v-else-if="!result && !paymentSatisfied" class="mt-1 text-sm text-[#991B1B]">Payment requirements must be satisfied before check-in.</p><p v-else-if="!result && !identityVerified" class="mt-1 text-sm text-[#6B7280]">Confirm identity verification to enable check-in.</p><p v-else-if="!result" class="mt-1 text-sm text-[#6B7280]">The backend will perform final check-in validation.</p><p v-else class="mt-1 text-sm text-[#166534]">Check-in completed successfully.</p></div><button type="button" :disabled="!canCheckIn" class="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#174A3A] px-5 text-sm font-semibold text-white hover:bg-[#0F3D2E] disabled:cursor-not-allowed disabled:opacity-50" @click="confirmCheckIn"><LoaderCircle v-if="submitting" :size="17" class="animate-spin" /><Check v-else :size="17" />{{ submitting ? 'Processing…' : result ? 'Checked in' : 'Check-in guest' }}</button></div></section>
      </template>
      <div v-else-if="!searching && !notFound && !errorMessage" class="rounded-xl border border-dashed border-[#DCE6DC] bg-white p-5 text-center text-sm sm:p-8 text-[#6B7280]"><Search :size="22" class="mx-auto mb-2 text-[#56806A]" /><p>Search by reservation code to review guest, room, and payment information.</p></div>
    </div>
  </section>
</template>
