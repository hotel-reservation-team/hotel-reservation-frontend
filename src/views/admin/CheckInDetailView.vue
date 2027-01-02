<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { AlertCircle, ArrowLeft, BedDouble, CalendarDays, Check, CircleDollarSign, CreditCard, LoaderCircle, UserRound, X } from 'lucide-vue-next';
import { RouterLink, useRoute } from 'vue-router';
import IdentityVerification from '../../components/admin/check-in/IdentityVerification.vue';
import { paymentService } from '../../services/paymentService';
import { reservationService, type CheckInResult } from '../../services/reservationService';
import type { PaymentMethod } from '../../types/payment';
import type { Reservation } from '../../types/reservation';

const route = useRoute();
const reservation = ref<Reservation | null>(null);
const loading = ref(true);
const loadError = ref('');
const submittingPayment = ref(false);
const submittingCheckIn = ref(false);
const refreshingPaymentState = ref(false);
const paymentOutcomeUnknown = ref(false);
const identityVerified = ref(false);
const paymentMethod = ref<PaymentMethod>('cash');
const transactionReference = ref('');
const errorMessage = ref('');
const result = ref<CheckInResult | null>(null);
const confirmationOpen = ref(false);
const backRouteName = computed(() => route.path.startsWith('/staff/') ? 'staff-check-in' : 'admin-check-in');
const statusEligible = computed(() => reservation.value?.status === 'confirmed');
const paymentSatisfied = computed(() => !!reservation.value && reservation.value.paymentStatus === 'paid' && reservation.value.remainingAmount === 0);
const canRecordPayment = computed(() => !!reservation.value && statusEligible.value && !paymentSatisfied.value && reservation.value.remainingAmount > 0 && !paymentOutcomeUnknown.value && !submittingPayment.value && !submittingCheckIn.value && !result.value);
const canCheckIn = computed(() => !!reservation.value && statusEligible.value && paymentSatisfied.value && identityVerified.value && !submittingPayment.value && !submittingCheckIn.value && !result.value);

onMounted(loadReservation);
watch(() => route.params.id, () => { void loadReservation(); });

async function loadReservation(): Promise<void> {
  loading.value = true;
  loadError.value = '';
  errorMessage.value = '';
  reservation.value = null;
  result.value = null;
  confirmationOpen.value = false;
  identityVerified.value = false;
  try {
    const id = Array.isArray(route.params.id) ? route.params.id[0] : route.params.id;
    reservation.value = await reservationService.getById(id);
    paymentOutcomeUnknown.value = false;
  } catch (error) {
    loadError.value = error instanceof Error ? error.message : 'Unable to load this reservation.';
  } finally {
    loading.value = false;
  }
}

function isPaymentSatisfied(item: Reservation): boolean {
  return item.paymentStatus === 'paid' && item.remainingAmount === 0;
}
async function refreshReservation(): Promise<Reservation> {
  if (!reservation.value) throw new Error('Reservation data is not available.');
  const fresh = await reservationService.getById(reservation.value.id);
  reservation.value = fresh;
  if (isPaymentSatisfied(fresh)) paymentOutcomeUnknown.value = false;
  return fresh;
}
async function recordRemainingPayment(): Promise<void> {
  if (!canRecordPayment.value || !reservation.value) return;
  submittingPayment.value = true;
  errorMessage.value = '';
  paymentOutcomeUnknown.value = true;
  try {
    await paymentService.recordRemainingPayment(reservation.value.id, paymentMethod.value, transactionReference.value);
    const fresh = await refreshReservation();
    transactionReference.value = '';
    if (!isPaymentSatisfied(fresh)) errorMessage.value = 'The payment request completed, but the refreshed reservation still shows an outstanding balance. Check the payment record with the backend before trying again.';
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not record the remaining payment.';
    try {
      const fresh = await refreshReservation();
      errorMessage.value = isPaymentSatisfied(fresh) ? '' : message + ' Reservation data was refreshed; confirm payment status before retrying.';
    } catch {
      paymentOutcomeUnknown.value = true;
      errorMessage.value = message + ' The reservation could not be refreshed, so payment status is unknown. Do not submit again until it is checked.';
    }
  } finally {
    submittingPayment.value = false;
  }
}
async function refreshPaymentState(): Promise<void> {
  if (refreshingPaymentState.value) return;
  refreshingPaymentState.value = true;
  errorMessage.value = '';
  try {
    const fresh = await refreshReservation();
    if (!isPaymentSatisfied(fresh)) errorMessage.value = 'The refreshed reservation still has an outstanding balance. Confirm with the backend that no payment was recorded before submitting again.';
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Could not refresh reservation payment status.';
  } finally {
    refreshingPaymentState.value = false;
  }
}
async function confirmCheckIn(): Promise<void> {
  if (!canCheckIn.value || !reservation.value) return;
  confirmationOpen.value = false;
  submittingCheckIn.value = true;
  errorMessage.value = '';
  try {
    const response = await reservationService.checkIn(reservation.value.reservationCode, identityVerified.value);
    if (response.reservationStatus.trim().toLowerCase() !== 'checked_in' || response.roomStatus.trim().toLowerCase() !== 'occupied') {
      throw new Error('The backend response did not confirm both checked-in reservation status and occupied room status. Refresh the reservation or contact the backend team.');
    }
    result.value = response;
    reservation.value = { ...reservation.value, status: 'checked_in' };
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Check-in could not be completed. Please try again.';
  } finally {
    submittingCheckIn.value = false;
  }
}
function formatDate(value?: string | null): string {
  const day = value?.trim().slice(0, 10);
  if (!day || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return '-';
  const date = new Date(day + 'T00:00:00');
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== day ? '-' : date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}
function formatDateTime(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}
function formatStatus(value: string): string {
  return value.replaceAll('_', ' ').replace(/^./, (letter) => letter.toUpperCase());
}
function formatMoney(value?: number): string {
  return value === undefined || value === null ? '-' : new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(value);
}
function depositPaid(item: Reservation): number {
  return Math.max(0, item.depositAmount - item.depositDue);
}
</script>
<template>
  <section class="min-h-full bg-[#F4F8F1] text-[#183B30]"><div class="mx-auto min-w-0 max-w-7xl space-y-6">
    <header class="flex flex-wrap items-start justify-between gap-4"><div><h1 class="text-2xl font-bold tracking-tight text-[#0F3D2E] sm:text-3xl">Check-in Details</h1><p class="mt-1 text-sm text-[#6B7280]">Review reservation details and complete guest check-in.</p></div><RouterLink :to="{ name: backRouteName }" class="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#DCE6DC] bg-white px-3 text-sm font-medium text-[#426451] hover:bg-[#F4F8F1]"><ArrowLeft :size="16" />Back to Check-in</RouterLink></header>
    <div v-if="loading" role="status" class="rounded-xl border border-[#DCE6DC] bg-white p-8 text-center text-sm text-[#6B7280]"><LoaderCircle :size="22" class="mx-auto mb-2 animate-spin text-[#174A3A]" />Loading reservation details...</div>
    <div v-else-if="loadError" role="alert" class="flex items-start gap-3 rounded-xl border border-[#FECACA] bg-white p-5 text-sm text-[#991B1B]"><AlertCircle :size="18" class="mt-0.5 shrink-0" /><div><p class="font-semibold">Unable to load reservation</p><p class="mt-1">{{ loadError }}</p></div></div>
    <div v-else-if="!reservation" role="status" class="rounded-xl border border-[#DCE6DC] bg-white p-6 text-sm text-[#6B7280]">Reservation data is unavailable.</div>
    <template v-else>
      <div v-if="result" role="status" class="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-4 text-sm text-[#166534]"><p class="font-semibold">Check-in completed</p><p class="mt-1">Reservation {{ reservation.reservationCode }} is checked in; room status is {{ formatStatus(result.roomStatus) }}.</p><p v-if="result.checkedInAt" class="mt-1">Checked in at {{ formatDateTime(result.checkedInAt) }}</p></div>
      <div v-if="errorMessage" role="alert" class="flex items-start gap-2 rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-4 text-sm text-[#991B1B]"><AlertCircle :size="18" class="mt-0.5 shrink-0" /><p>{{ errorMessage }}</p></div>
      <div class="grid gap-5 lg:grid-cols-2">
        <section class="rounded-xl border border-[#DCE6DC] bg-white p-5 shadow-sm" aria-labelledby="reservation-info"><h2 id="reservation-info" class="flex items-center gap-2 font-semibold text-[#174A3A]"><CalendarDays :size="18" />Reservation Information</h2><dl class="mt-4 grid gap-4 text-sm sm:grid-cols-2">
          <div><dt class="text-xs text-[#6B7280]">Reservation ID</dt><dd class="mt-1 font-medium">{{ reservation.id }}</dd></div><div><dt class="text-xs text-[#6B7280]">Reservation Code</dt><dd class="mt-1 font-medium">{{ reservation.reservationCode || '-' }}</dd></div>
          <div><dt class="text-xs text-[#6B7280]">Status</dt><dd class="mt-1 font-medium">{{ formatStatus(reservation.status) }}</dd></div><div><dt class="text-xs text-[#6B7280]">Created</dt><dd class="mt-1 font-medium">{{ reservation.createdAt ? formatDateTime(reservation.createdAt) : '-' }}</dd></div>
          <div><dt class="text-xs text-[#6B7280]">Scheduled Check-in</dt><dd class="mt-1 font-medium">{{ formatDate(reservation.checkIn) }}</dd></div><div><dt class="text-xs text-[#6B7280]">Scheduled Check-out</dt><dd class="mt-1 font-medium">{{ formatDate(reservation.checkOut) }}</dd></div>
          <div><dt class="text-xs text-[#6B7280]">Total Reservation Amount</dt><dd class="mt-1 font-semibold">{{ formatMoney(reservation.totalPrice) }}</dd></div><div v-if="reservation.specialRequests" class="sm:col-span-2"><dt class="text-xs text-[#6B7280]">Special Requests</dt><dd class="mt-1 whitespace-pre-wrap font-medium">{{ reservation.specialRequests }}</dd></div>
        </dl></section>
        <section class="rounded-xl border border-[#DCE6DC] bg-white p-5 shadow-sm" aria-labelledby="guest-info"><h2 id="guest-info" class="flex items-center gap-2 font-semibold text-[#174A3A]"><UserRound :size="18" />Guest Information</h2><dl class="mt-4 grid gap-4 text-sm sm:grid-cols-2">
          <div><dt class="text-xs text-[#6B7280]">Guest Name</dt><dd class="mt-1 font-medium">{{ reservation.guestName }}</dd></div><div><dt class="text-xs text-[#6B7280]">Email</dt><dd class="mt-1 break-all font-medium">{{ reservation.email || '-' }}</dd></div><div><dt class="text-xs text-[#6B7280]">Phone</dt><dd class="mt-1 font-medium">{{ reservation.phone || '-' }}</dd></div><div><dt class="text-xs text-[#6B7280]">Adults / Children</dt><dd class="mt-1 font-medium">{{ reservation.adults }} / {{ reservation.children }}</dd></div>
        </dl></section>
        <section class="rounded-xl border border-[#DCE6DC] bg-white p-5 shadow-sm" aria-labelledby="room-info"><h2 id="room-info" class="flex items-center gap-2 font-semibold text-[#174A3A]"><BedDouble :size="18" />Room Information</h2><dl class="mt-4 grid gap-4 text-sm sm:grid-cols-2">
          <div><dt class="text-xs text-[#6B7280]">Room Number</dt><dd class="mt-1 font-medium">{{ reservation.roomNumber || '-' }}</dd></div><div><dt class="text-xs text-[#6B7280]">Room Type</dt><dd class="mt-1 font-medium">{{ reservation.roomType }}</dd></div><div><dt class="text-xs text-[#6B7280]">Room ID</dt><dd class="mt-1 font-medium">{{ reservation.roomId || '-' }}</dd></div><div v-if="reservation.nightlyRate !== undefined"><dt class="text-xs text-[#6B7280]">Nightly Rate</dt><dd class="mt-1 font-medium">{{ formatMoney(reservation.nightlyRate) }}</dd></div>
        </dl></section>
        <section class="rounded-xl border border-[#DCE6DC] bg-white p-5 shadow-sm" aria-labelledby="payment-info"><h2 id="payment-info" class="flex items-center gap-2 font-semibold text-[#174A3A]"><CircleDollarSign :size="18" />Payment Information</h2><dl class="mt-4 grid gap-4 text-sm sm:grid-cols-2">
          <div><dt class="text-xs text-[#6B7280]">Total Reservation Amount</dt><dd class="mt-1 font-semibold">{{ formatMoney(reservation.totalPrice) }}</dd></div><div><dt class="text-xs text-[#6B7280]">Deposit Paid</dt><dd class="mt-1 font-medium">{{ formatMoney(depositPaid(reservation)) }}</dd></div>
          <div><dt class="text-xs text-[#6B7280]">Remaining Payment</dt><dd class="mt-1 font-medium" :class="reservation.remainingAmount > 0 ? 'text-[#A16207]' : 'text-[#166534]'">{{ formatMoney(reservation.remainingAmount) }}{{ reservation.remainingAmount > 0 ? ' - Pending' : ' - Paid' }}</dd></div><div><dt class="text-xs text-[#6B7280]">Payment Status</dt><dd class="mt-1 font-medium">{{ formatStatus(reservation.paymentStatus) }}</dd></div>
        </dl>
        <div v-if="canRecordPayment" class="mt-5 space-y-3 border-t border-[#E7EEE7] pt-4"><p class="text-sm text-[#52645A]">Record the exact outstanding amount of <strong class="text-[#183B30]">{{ formatMoney(reservation.remainingAmount) }}</strong>.</p><div class="grid gap-3 sm:grid-cols-2">
          <label class="text-xs font-medium text-[#52645A]">Payment method<select v-model="paymentMethod" :disabled="submittingPayment" class="mt-1 block h-10 w-full rounded-lg border border-[#D1D5DB] bg-white px-3 text-sm"><option value="cash">Cash</option><option value="bank_transfer">Bank Transfer</option></select></label>
          <label class="text-xs font-medium text-[#52645A]">Transaction reference (optional)<input v-model="transactionReference" :disabled="submittingPayment" class="mt-1 block h-10 w-full rounded-lg border border-[#D1D5DB] px-3 text-sm" /></label>
        </div><button type="button" :disabled="!canRecordPayment" class="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-[#174A3A] px-4 text-sm font-semibold text-white disabled:opacity-60" @click="recordRemainingPayment"><LoaderCircle v-if="submittingPayment" :size="16" class="animate-spin" /><CreditCard v-else :size="16" />{{ submittingPayment ? 'Recording payment...' : 'Confirm payment of ' + formatMoney(reservation.remainingAmount) }}</button></div>
        <div v-if="paymentOutcomeUnknown" class="mt-4 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3 text-sm text-[#92400E]">Payment status needs a fresh backend check before another submission.<button type="button" :disabled="refreshingPaymentState" class="ml-2 inline-flex items-center gap-1 font-semibold underline disabled:opacity-60" @click="refreshPaymentState"><LoaderCircle v-if="refreshingPaymentState" :size="14" class="animate-spin" /><span v-else>Refresh payment status</span></button></div>
        <p v-else-if="!paymentSatisfied && !canRecordPayment" class="mt-4 text-sm font-medium text-[#991B1B]">Payment is incomplete. The remaining balance cannot be submitted in the current reservation state.</p>
        <div v-if="reservation.payments.length" class="mt-5 overflow-x-auto border-t border-[#E7EEE7] pt-4"><h3 class="text-xs font-semibold uppercase tracking-wide text-[#6B7280]">Payment History</h3><table class="mt-2 w-full min-w-[440px] text-left text-xs"><thead class="text-[#6B7280]"><tr><th class="py-2 pr-2">Type</th><th class="py-2 pr-2">Amount</th><th class="py-2 pr-2">Method</th><th class="py-2">Date</th></tr></thead><tbody class="divide-y divide-[#EEF2EE]"><tr v-for="(payment, index) in reservation.payments" :key="String(payment.id ?? index)"><td class="py-2 pr-2">{{ payment.type }}</td><td class="py-2 pr-2">{{ formatMoney(payment.amount) }}</td><td class="py-2 pr-2">{{ payment.method || '-' }}</td><td class="py-2">{{ payment.paidAt ? formatDateTime(payment.paidAt) : '-' }}</td></tr></tbody></table></div>
        </section>
      </div>
      <section class="rounded-xl border border-[#DCE6DC] bg-white p-5 shadow-sm" aria-labelledby="checkin-action"><h2 id="checkin-action" class="mb-4 font-semibold text-[#174A3A]">Check-in Action</h2><div class="grid gap-5 lg:grid-cols-[1fr_auto] lg:items-end">
        <div><IdentityVerification v-model="identityVerified" /><p class="mt-3 text-sm" :class="!statusEligible || !paymentSatisfied ? 'text-[#991B1B]' : identityVerified ? 'text-[#166534]' : 'text-[#6B7280]'">{{ !statusEligible ? 'This reservation is not eligible for check-in.' : !paymentSatisfied ? 'Record and refresh the remaining payment before check-in.' : !identityVerified ? 'Identity verification is required.' : 'Identity and payment requirements are complete.' }}</p></div>
        <button type="button" :disabled="!canCheckIn" class="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#174A3A] px-5 text-sm font-semibold text-white hover:bg-[#0F3D2E] disabled:cursor-not-allowed disabled:opacity-50" @click="confirmationOpen = true"><LoaderCircle v-if="submittingCheckIn" :size="17" class="animate-spin" /><Check v-else :size="17" />{{ submittingCheckIn ? 'Confirming...' : result ? 'Checked in' : 'Confirm Check-in' }}</button>
      </div></section>
    </template>
    <Teleport to="body">
      <div v-if="confirmationOpen && reservation" class="fixed inset-0 z-50 flex items-center justify-center bg-[#0F3D2E]/50 p-3 backdrop-blur-[1px] sm:p-4" role="dialog" aria-modal="true" aria-labelledby="checkin-confirm-title" @click.self="!submittingCheckIn && (confirmationOpen = false)">
        <div class="w-full max-w-md rounded-2xl border border-[#DCE6DC] bg-white p-5 shadow-xl sm:p-6">
          <div class="flex items-start justify-between gap-3">
            <div><h2 id="checkin-confirm-title" class="text-lg font-semibold text-[#183B30]">Confirm guest check-in</h2><p class="mt-2 text-sm leading-5 text-[#6B7280]">Check in <strong class="font-semibold text-[#183B30]">{{ reservation.guestName }}</strong> for reservation <strong class="font-semibold text-[#183B30]">{{ reservation.reservationCode }}</strong>, room <strong class="font-semibold text-[#183B30]">{{ reservation.roomNumber }}</strong>?</p></div>
            <button type="button" :disabled="submittingCheckIn" aria-label="Close confirmation" class="rounded p-1 text-[#6B7280] hover:bg-[#F4F8F1] disabled:opacity-50" @click="confirmationOpen = false"><X :size="18" /></button>
          </div>
          <div class="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-end">
            <button type="button" :disabled="submittingCheckIn" class="w-full rounded-lg border border-[#DCE6DC] px-4 py-2 text-sm font-medium text-[#183B30] hover:bg-[#F4F8F1] disabled:opacity-50 sm:w-auto" @click="confirmationOpen = false">Cancel</button>
            <button type="button" :disabled="!canCheckIn || submittingCheckIn" class="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#174A3A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0F3D2E] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto" @click="confirmCheckIn"><LoaderCircle v-if="submittingCheckIn" :size="16" class="animate-spin" /><Check v-else :size="16" />{{ submittingCheckIn ? 'Checking in...' : 'Confirm Check-in' }}</button>
          </div>
        </div>
      </div>
    </Teleport>
  </div></section>
</template>