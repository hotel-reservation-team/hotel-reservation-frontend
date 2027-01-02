<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { AlertCircle, Check, CircleDollarSign, LoaderCircle, Search, UserRound, X } from 'lucide-vue-next';
import IdentityVerification from '../../components/admin/check-in/IdentityVerification.vue';
import { paymentService } from '../../services/paymentService';
import { reservationService, type CheckInResult } from '../../services/reservationService';
import type { PaymentMethod } from '../../types/payment';
import type { Reservation } from '../../types/reservation';

const searchCode = ref('');
const loadedReservationCode = ref('');
const reservations = ref<Reservation[]>([]);
const reservation = ref<Reservation | null>(null);
const loading = ref(true);
const searching = ref(false);
const submittingPayment = ref(false);
const submittingCheckIn = ref(false);
const refreshingPaymentState = ref(false);
const paymentOutcomeUnknown = ref(false);
const uncertainPaymentReservationIds = ref<Set<number>>(new Set());
const identityVerified = ref(false);
const paymentMethod = ref<PaymentMethod>('cash');
const transactionReference = ref('');
const errorMessage = ref('');
const listError = ref('');
const notFound = ref(false);
const result = ref<CheckInResult | null>(null);

const statusEligible = computed(() => reservation.value?.status === 'confirmed');
const paymentSatisfied = computed(() => {
  if (!reservation.value) return false;
  return reservation.value.paymentStatus === 'paid' && reservation.value.remainingAmount === 0;
});
const canRecordPayment = computed(() => !!reservation.value && statusEligible.value &&
  !paymentSatisfied.value && reservation.value.remainingAmount > 0 && !paymentOutcomeUnknown.value && !submittingPayment.value && !submittingCheckIn.value && !result.value);
const canCheckIn = computed(() => !!reservation.value && statusEligible.value && paymentSatisfied.value &&
  identityVerified.value && !submittingPayment.value && !submittingCheckIn.value && !result.value);

onMounted(loadReservations);

async function loadReservations(): Promise<void> {
  loading.value = true;
  listError.value = '';
  try {
    const firstPage = await reservationService.list({ page: 1, per_page: 100, status: 'confirmed' });
    const all = [...firstPage.data];
    for (let page = 2; page <= firstPage.meta.lastPage; page += 1) {
      const next = await reservationService.list({ page, per_page: 100, status: 'confirmed' });
      all.push(...next.data);
    }
    reservations.value = all.filter((item) => item.status === 'confirmed');
  } catch (error) {
    listError.value = error instanceof Error ? error.message : 'Failed to load reservations.';
  } finally {
    loading.value = false;
  }
}

async function refreshReservation(code: string): Promise<Reservation> {
  const refreshed = await reservationService.lookupByCode(code);
  reservation.value = refreshed;
  if (isPaymentSatisfied(refreshed)) {
    uncertainPaymentReservationIds.value.delete(refreshed.id);
  }
  paymentOutcomeUnknown.value = uncertainPaymentReservationIds.value.has(refreshed.id);
  reservations.value = reservations.value.map((item) => item.id === refreshed.id ? refreshed : item);
  return refreshed;
}

async function searchReservation(): Promise<void> {
  if (searching.value || submittingPayment.value || submittingCheckIn.value) return;
  const requestedCode = searchCode.value.trim();
  if (!requestedCode) return;
  searching.value = true;
  reservation.value = null;
  loadedReservationCode.value = '';
  result.value = null;
  errorMessage.value = '';
  notFound.value = false;
  identityVerified.value = false;
  paymentOutcomeUnknown.value = false;
  try {
    reservation.value = await reservationService.lookupByCode(requestedCode);
    loadedReservationCode.value = requestedCode;
    if (isPaymentSatisfied(reservation.value)) uncertainPaymentReservationIds.value.delete(reservation.value.id);
    paymentOutcomeUnknown.value = uncertainPaymentReservationIds.value.has(reservation.value.id);
    if (reservation.value.status !== 'confirmed') {
      errorMessage.value = `This reservation is ${formatStatus(reservation.value.status)} and is not eligible for check-in.`;
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to search reservations. Please try again.';
    if (/not found/i.test(message)) notFound.value = true;
    else errorMessage.value = message;
  } finally {
    searching.value = false;
  }
}

function selectReservation(item: Reservation): void {
  reservation.value = item;
  searchCode.value = item.reservationCode;
  loadedReservationCode.value = item.reservationCode;
  result.value = null;
  errorMessage.value = '';
  notFound.value = false;
  identityVerified.value = false;
  paymentOutcomeUnknown.value = false;
  if (isPaymentSatisfied(item)) uncertainPaymentReservationIds.value.delete(item.id);
  paymentOutcomeUnknown.value = uncertainPaymentReservationIds.value.has(item.id);
}

function clearSelection(): void {
  searchCode.value = '';
  loadedReservationCode.value = '';
  reservation.value = null;
  result.value = null;
  errorMessage.value = '';
  notFound.value = false;
  identityVerified.value = false;
  transactionReference.value = '';
  paymentOutcomeUnknown.value = false;
}

async function recordRemainingPayment(): Promise<void> {
  if (!canRecordPayment.value || !reservation.value || !loadedReservationCode.value) return;
  submittingPayment.value = true;
  errorMessage.value = '';
  uncertainPaymentReservationIds.value.add(reservation.value.id);
  paymentOutcomeUnknown.value = true;
  try {
    await paymentService.recordRemainingPayment(reservation.value.id, paymentMethod.value, transactionReference.value);
    const refreshed = await refreshReservation(loadedReservationCode.value);
    transactionReference.value = '';
    if (!isPaymentSatisfied(refreshed)) {
      errorMessage.value = 'The payment request completed, but the refreshed reservation still shows an outstanding balance. Check the payment record with the backend before trying again.';
    }
  } catch (error) {
    const requestMessage = error instanceof Error ? error.message : 'Could not record the remaining payment.';
    try {
      const refreshed = await refreshReservation(loadedReservationCode.value);
      errorMessage.value = isPaymentSatisfied(refreshed)
        ? ''
        : `${requestMessage} Reservation data was refreshed; confirm payment status before retrying.`;
    } catch {
      paymentOutcomeUnknown.value = true;
      errorMessage.value = `${requestMessage} The reservation could not be refreshed, so payment status is unknown. Do not submit again until it is checked.`;
    }
  } finally {
    submittingPayment.value = false;
  }
}

async function refreshPaymentState(): Promise<void> {
  if (!loadedReservationCode.value || refreshingPaymentState.value) return;
  refreshingPaymentState.value = true;
  errorMessage.value = '';
  try {
    const refreshed = await refreshReservation(loadedReservationCode.value);
    if (!isPaymentSatisfied(refreshed)) {
      errorMessage.value = 'The refreshed reservation still has an outstanding balance. Confirm with the backend that no payment was recorded before submitting again.';
    }
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Could not refresh reservation payment status.';
  } finally {
    refreshingPaymentState.value = false;
  }
}

function isPaymentSatisfied(item: Reservation): boolean {
  return item.paymentStatus === 'paid' && item.remainingAmount === 0;
}

async function confirmCheckIn(): Promise<void> {
  if (!canCheckIn.value || !reservation.value || !loadedReservationCode.value) return;
  submittingCheckIn.value = true;
  errorMessage.value = '';
  try {
    const response = await reservationService.checkIn(loadedReservationCode.value, identityVerified.value);
    if (response.reservationStatus.trim().toLowerCase() !== 'checked_in' || response.roomStatus.trim().toLowerCase() !== 'occupied') {
      throw new Error('The backend response did not confirm both checked-in reservation status and occupied room status. Refresh the reservation or contact the backend team.');
    }
    result.value = response;
    reservation.value = { ...reservation.value, status: 'checked_in' };
    reservations.value = reservations.value.filter((item) => item.id !== reservation.value?.id);
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Check-in could not be completed. Please try again.';
  } finally {
    submittingCheckIn.value = false;
  }
}

function depositPaid(item: Reservation): number {
  return Math.max(0, item.depositAmount - item.depositDue);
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
    <div class="mx-auto min-w-0 max-w-7xl space-y-6">
      <header>
        <h1 class="text-2xl font-bold tracking-tight text-[#0F3D2E] sm:text-3xl">Check-in</h1>
        <p class="mt-1 text-sm text-[#6B7280]">Review the reservation, verify identity, collect the balance, and confirm arrival.</p>
      </header>

      <section class="rounded-xl border border-[#DCE6DC] bg-white p-4 shadow-sm sm:p-5" aria-labelledby="reservation-search-title">
        <h2 id="reservation-search-title" class="font-semibold text-[#0F3D2E]">Search by reservation code</h2>
        <form class="mt-3 flex flex-col gap-3 sm:flex-row" @submit.prevent="searchReservation"><label class="sr-only" for="reservation-code">Reservation code</label><div class="relative min-w-0 flex-1"><Search :size="17" class="absolute left-3 top-1/2 -translate-y-1/2 text-[#6B7280]" /><input id="reservation-code" v-model="searchCode" :disabled="searching || submittingPayment || submittingCheckIn" placeholder="Enter reservation code" class="h-11 w-full rounded-lg border border-[#D1D5DB] pl-10 pr-3 text-sm outline-none focus:border-[#174A3A] focus:ring-2 focus:ring-[#174A3A]/15" /></div><button type="submit" :disabled="searching || submittingPayment || submittingCheckIn || !searchCode.trim()" class="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#174A3A] px-5 text-sm font-semibold text-white disabled:opacity-60"><LoaderCircle v-if="searching" :size="16" class="animate-spin" /><Search v-else :size="16" />Search</button><button v-if="reservation || errorMessage || notFound" type="button" :disabled="submittingPayment || submittingCheckIn" class="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-[#DCE6DC] px-4 text-sm text-[#426451] disabled:opacity-60" @click="clearSelection"><X :size="16" />Clear</button></form>
      </section>

      <section class="overflow-hidden rounded-xl border border-[#DCE6DC] bg-white shadow-sm" aria-labelledby="checkin-list-title">
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7EEE7] p-4 sm:p-5">
          <div><h2 id="checkin-list-title" class="font-semibold text-[#0F3D2E]">Reservations ready for check-in</h2><p class="mt-1 text-xs text-[#6B7280]">Confirmed reservations. The backend performs final eligibility validation.</p></div>
          <button type="button" :disabled="loading" class="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#DCE6DC] px-3 text-sm font-medium text-[#426451] hover:bg-[#F4F8F1] disabled:opacity-60" @click="loadReservations"><LoaderCircle v-if="loading" :size="15" class="animate-spin" /><span v-else>Refresh</span></button>
        </div>
        <div v-if="loading" class="p-8 text-center text-sm text-[#6B7280]" role="status"><LoaderCircle :size="20" class="mx-auto mb-2 animate-spin text-[#174A3A]" />Loading reservations…</div>
        <div v-else-if="listError" class="flex gap-2 p-5 text-sm text-[#991B1B]" role="alert"><AlertCircle :size="18" class="shrink-0" />{{ listError }}</div>
        <div v-else-if="!reservations.length" class="p-8 text-center text-sm text-[#6B7280]">No confirmed reservations are available for check-in.</div>
        <div v-else class="overflow-x-auto">
          <table class="w-full min-w-[760px] table-fixed text-center text-sm">
            <colgroup><col class="w-[20%]" /><col class="w-[22%]" /><col class="w-[12%]" /><col class="w-[16%]" /><col class="w-[16%]" /><col class="w-[14%]" /></colgroup>
            <thead class="border-b border-[#E7EEE7] bg-[#F8FAF7] text-xs font-semibold uppercase tracking-wide text-[#6B7280]"><tr><th scope="col" class="px-3 py-3 sm:px-4">Reservation Code</th><th scope="col" class="px-3 py-3 sm:px-4">Guest</th><th scope="col" class="px-3 py-3 sm:px-4">Room</th><th scope="col" class="px-3 py-3 sm:px-4">Deposit Paid</th><th scope="col" class="px-3 py-3 sm:px-4">Remaining</th><th scope="col" class="px-3 py-3 sm:px-4">Action</th></tr></thead>
            <tbody class="divide-y divide-[#EEF2EE]"><tr v-for="item in reservations" :key="item.id" class="hover:bg-[#F8FAF7]"><td class="break-words px-3 py-3 font-semibold text-[#174A3A] [overflow-wrap:anywhere] sm:px-4">{{ item.reservationCode }}</td><td class="break-words px-3 py-3 [overflow-wrap:anywhere] sm:px-4">{{ item.guestName }}</td><td class="break-words px-3 py-3 sm:px-4">{{ item.roomNumber }}</td><td class="whitespace-nowrap px-3 py-3 tabular-nums sm:px-4">{{ formatMoney(depositPaid(item)) }}</td><td class="whitespace-nowrap px-3 py-3 tabular-nums sm:px-4">{{ formatMoney(item.remainingAmount) }}</td><td class="px-3 py-3 sm:px-4"><button type="button" class="inline-flex items-center justify-center rounded-lg bg-[#174A3A] px-3 py-2 text-xs font-semibold text-white hover:bg-[#0F3D2E]" @click="selectReservation(item)">Check-in</button></td></tr></tbody>
          </table>
        </div>
      </section>

      <div v-if="notFound" role="status" class="rounded-xl border border-[#DCE6DC] bg-white p-4 text-sm text-[#426451]">No reservation was found for that code. Check the code and try again.</div>
      <div v-if="errorMessage" role="alert" class="flex items-start gap-2 rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-4 text-sm text-[#991B1B]"><AlertCircle :size="18" class="mt-0.5 shrink-0" /><p>{{ errorMessage }}</p></div>
      <div v-if="searching" role="status" class="rounded-xl border border-[#DCE6DC] bg-white p-6 text-center text-sm text-[#6B7280]"><LoaderCircle :size="19" class="mx-auto mb-2 animate-spin text-[#174A3A]" />Looking up reservation…</div>

      <template v-if="reservation">
        <div v-if="result" role="status" class="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-4 text-sm text-[#166534]"><p class="font-semibold">Check-in completed</p><p class="mt-1">Reservation {{ reservation.reservationCode }} is checked in; room status is {{ formatStatus(result.roomStatus) }}.</p><p v-if="result.checkedInAt" class="mt-1">Checked in at {{ formatDateTime(result.checkedInAt) }}</p></div>

        <section class="rounded-xl border border-[#DCE6DC] bg-white p-4 shadow-sm sm:p-6">
          <h2 class="mb-4 text-lg font-semibold text-[#0F3D2E]">Check-in details</h2>
          <div class="grid gap-5 lg:grid-cols-2">
            <article class="rounded-lg border border-[#E7EEE7] p-4"><h3 class="flex items-center gap-2 font-semibold text-[#174A3A]"><UserRound :size="17" />Reservation Information</h3><dl class="mt-4 grid gap-3 text-sm sm:grid-cols-2"><div><dt class="text-xs text-[#6B7280]">Reservation Code</dt><dd class="mt-0.5 font-medium">{{ reservation.reservationCode }}</dd></div><div><dt class="text-xs text-[#6B7280]">Guest</dt><dd class="mt-0.5 font-medium">{{ reservation.guestName }}</dd></div><div><dt class="text-xs text-[#6B7280]">Email</dt><dd class="mt-0.5 break-all font-medium">{{ reservation.email || '—' }}</dd></div><div><dt class="text-xs text-[#6B7280]">Phone</dt><dd class="mt-0.5 font-medium">{{ reservation.phone || '—' }}</dd></div><div><dt class="text-xs text-[#6B7280]">Room</dt><dd class="mt-0.5 font-medium">{{ reservation.roomNumber }} · {{ reservation.roomType }}</dd></div><div><dt class="text-xs text-[#6B7280]">Status</dt><dd class="mt-0.5 font-medium">{{ formatStatus(reservation.status) }}</dd></div><div><dt class="text-xs text-[#6B7280]">Check-in</dt><dd class="mt-0.5 font-medium">{{ formatDate(reservation.checkIn) }}</dd></div><div><dt class="text-xs text-[#6B7280]">Check-out</dt><dd class="mt-0.5 font-medium">{{ formatDate(reservation.checkOut) }}</dd></div><div class="sm:col-span-2"><dt class="text-xs text-[#6B7280]">Total reservation amount</dt><dd class="mt-0.5 font-semibold">{{ formatMoney(reservation.totalPrice) }}</dd></div></dl></article>

            <div class="space-y-5">
              <IdentityVerification v-model="identityVerified" />
              <article class="rounded-lg border border-[#E7EEE7] p-4"><h3 class="flex items-center gap-2 font-semibold text-[#174A3A]"><CircleDollarSign :size="17" />Payment Information</h3><dl class="mt-4 grid gap-3 text-sm sm:grid-cols-2"><div><dt class="text-xs text-[#6B7280]">Total reservation amount</dt><dd class="mt-0.5 font-semibold">{{ formatMoney(reservation.totalPrice) }}</dd></div><div><dt class="text-xs text-[#6B7280]">Deposit paid</dt><dd class="mt-0.5 font-medium">{{ formatMoney(depositPaid(reservation)) }}</dd></div><div><dt class="text-xs text-[#6B7280]">Remaining payment</dt><dd class="mt-0.5 font-medium" :class="reservation.remainingAmount > 0 ? 'text-[#A16207]' : 'text-[#166534]'">{{ formatMoney(reservation.remainingAmount) }}{{ reservation.remainingAmount > 0 ? ' · Pending' : ' · Paid' }}</dd></div><div><dt class="text-xs text-[#6B7280]">Payment status</dt><dd class="mt-0.5 font-medium">{{ formatStatus(reservation.paymentStatus) }}</dd></div></dl>
                <div v-if="canRecordPayment" class="mt-4 space-y-3 border-t border-[#E7EEE7] pt-4"><p class="text-sm text-[#52645A]">Record the exact outstanding amount of <strong class="text-[#183B30]">{{ formatMoney(reservation.remainingAmount) }}</strong>.</p><div class="grid gap-3 sm:grid-cols-2"><label class="text-xs font-medium text-[#52645A]">Payment method<select v-model="paymentMethod" :disabled="submittingPayment" class="mt-1 block h-10 w-full rounded-lg border border-[#D1D5DB] bg-white px-3 text-sm"><option value="cash">Cash</option><option value="bank_transfer">Bank Transfer</option></select></label><label class="text-xs font-medium text-[#52645A]">Transaction reference (optional)<input v-model="transactionReference" :disabled="submittingPayment" class="mt-1 block h-10 w-full rounded-lg border border-[#D1D5DB] px-3 text-sm" /></label></div><button type="button" :disabled="!canRecordPayment" class="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-[#174A3A] px-4 text-sm font-semibold text-white disabled:opacity-60" @click="recordRemainingPayment"><LoaderCircle v-if="submittingPayment" :size="16" class="animate-spin" /><Check v-else :size="16" />{{ submittingPayment ? 'Recording payment…' : `Confirm payment of ${formatMoney(reservation.remainingAmount)}` }}</button></div>
                <div v-if="paymentOutcomeUnknown" class="mt-4 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3 text-sm text-[#92400E]">Payment status needs a fresh backend check before another submission.<button type="button" :disabled="refreshingPaymentState" class="ml-2 inline-flex items-center gap-1 font-semibold underline disabled:opacity-60" @click="refreshPaymentState"><LoaderCircle v-if="refreshingPaymentState" :size="14" class="animate-spin" /><span v-else>Refresh payment status</span></button></div>
                <p v-else-if="!paymentSatisfied && !canRecordPayment" class="mt-4 text-sm font-medium text-[#991B1B]">Payment is incomplete. The remaining balance cannot be submitted in the current reservation state.</p>
                <div v-if="reservation.payments?.length" class="mt-4 overflow-x-auto border-t border-[#E7EEE7] pt-3"><h4 class="text-xs font-semibold uppercase tracking-wide text-[#6B7280]">Payment history</h4><table class="mt-2 w-full min-w-[440px] text-left text-xs"><thead class="text-[#6B7280]"><tr><th class="py-2 pr-2">Type</th><th class="py-2 pr-2">Amount</th><th class="py-2 pr-2">Method</th><th class="py-2">Date</th></tr></thead><tbody class="divide-y divide-[#EEF2EE]"><tr v-for="(payment, index) in reservation.payments" :key="`${payment.paidAt}-${index}`"><td class="py-2 pr-2">{{ payment.type }}</td><td class="py-2 pr-2">{{ formatMoney(payment.amount) }}</td><td class="py-2 pr-2">{{ payment.method || '—' }}</td><td class="py-2">{{ payment.paidAt ? formatDateTime(payment.paidAt) : '—' }}</td></tr></tbody></table></div>
              </article>
            </div>
          </div>
          <div class="mt-5 flex flex-col gap-3 border-t border-[#E7EEE7] pt-4 sm:flex-row sm:items-center sm:justify-between"><p class="text-sm" :class="!statusEligible || !paymentSatisfied ? 'text-[#991B1B]' : identityVerified ? 'text-[#166534]' : 'text-[#6B7280]'">{{ !statusEligible ? 'This reservation is not eligible for check-in.' : !paymentSatisfied ? 'Record and refresh the remaining payment before check-in.' : !identityVerified ? 'Identity verification is required.' : 'Identity and payment requirements are complete.' }}</p><button type="button" :disabled="!canCheckIn" class="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#174A3A] px-5 text-sm font-semibold text-white hover:bg-[#0F3D2E] disabled:cursor-not-allowed disabled:opacity-50" @click="confirmCheckIn"><LoaderCircle v-if="submittingCheckIn" :size="17" class="animate-spin" /><Check v-else :size="17" />{{ submittingCheckIn ? 'Confirming…' : result ? 'Checked in' : 'Confirm Check-in' }}</button></div>
        </section>
      </template>
    </div>
  </section>
</template>
