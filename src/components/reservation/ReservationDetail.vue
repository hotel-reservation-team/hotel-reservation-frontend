<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import {
  ArrowLeft,
  Ban,
  BedDouble,
  CalendarDays,
  ClipboardList,
  CreditCard,
  Info,
  Pencil,
  RefreshCw,
  UserRound,
} from 'lucide-vue-next';
import { RouterLink, useRoute } from 'vue-router';
import { useReservationStore, type ToastVariant } from '../../stores/reservationStore';
import { ApiRequestError } from '../../services/apiError';
import { roomService } from '../../services/roomService';
import { roomTypeService } from '../../services/roomTypeService';
import type { PaymentMethod } from '../../types/payment';
import {
  formatCurrency,
  formatDisplayDate,
  formatDisplayDateTime,
  formatPaymentMethod,
  formatPaymentType,
  getDisplayReservationCode,
} from '../../utils/reservationFormat';
import ReservationConfirmDialog from './ReservationConfirmDialog.vue';
import ReservationStatus from './ReservationStatus.vue';
import PaymentStatusBadge from './PaymentStatusBadge.vue';
import ReservationToast from './ReservationToast.vue';
import { getReservationPaths } from '../../utils/reservationPaths';

const route = useRoute();
const store = useReservationStore();
const paths = computed(() => getReservationPaths(route.path));

const reservation = computed(() => store.currentReservation);
const roomImageUrl = ref('');
const cancelDialogOpen = ref(false);
const cancelBusy = ref(false);
const actionError = ref('');

const paymentModal = ref<'deposit' | 'remaining' | null>(null);
const paymentConfirmOpen = ref(false);
const paymentMethod = ref<PaymentMethod>('cash');
const transactionReference = ref('');
const paymentError = ref('');
const paymentFieldErrors = ref<Record<string, string[]>>({});

const toastMessage = ref('');
const toastVariant = ref<ToastVariant>('success');
let toastTimer: ReturnType<typeof setTimeout> | undefined;

function showToast(message: string, variant: ToastVariant = 'success'): void {
  toastMessage.value = message;
  toastVariant.value = variant;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastMessage.value = '';
  }, 4500);
}

const reservationCode = computed(() =>
  getDisplayReservationCode(reservation.value?.reservationCode, reservation.value?.id)
);

const nights = computed(() => {
  if (!reservation.value?.checkIn || !reservation.value?.checkOut) return 0;
  const checkIn = Date.parse(`${reservation.value.checkIn}T00:00:00Z`);
  const checkOut = Date.parse(`${reservation.value.checkOut}T00:00:00Z`);
  if (Number.isNaN(checkIn) || Number.isNaN(checkOut)) return 0;
  return Math.max(0, Math.round((checkOut - checkIn) / 86_400_000));
});

const canModify = computed(
  () =>
    Boolean(reservation.value) &&
    !reservation.value!.rawStatus &&
    (reservation.value!.status === 'pending' || reservation.value!.status === 'confirmed')
);

const canPayDeposit = computed(
  () =>
    canModify.value &&
    (reservation.value?.depositDue ?? 0) > 0
);

const canPayRemaining = computed(
  () =>
    Boolean(reservation.value) &&
    !reservation.value!.rawStatus &&
    reservation.value!.status === 'confirmed' &&
    reservation.value!.depositDue <= 0 &&
    reservation.value!.remainingAmount > 0
);

const paymentModalAmount = computed(() => {
  if (!reservation.value) return 0;
  return paymentModal.value === 'deposit'
    ? reservation.value.depositDue
    : reservation.value.remainingAmount;
});

const paymentConfirmMessage = computed(() => {
  if (!reservation.value || !paymentModal.value) return '';
  const methodLabel = formatPaymentMethod(paymentMethod.value);
  const amountLabel = formatCurrency(paymentModalAmount.value);
  const refNote = transactionReference.value.trim()
    ? ` (Ref: ${transactionReference.value.trim()})`
    : '';
  if (paymentModal.value === 'deposit') {
    return `Record the 30% deposit payment of ${amountLabel} via ${methodLabel}${refNote} for ${reservationCode.value}? The server will apply deposit_due and update the reservation and payment statuses.`;
  }
  return `Record the remaining payment of ${amountLabel} via ${methodLabel}${refNote} for ${reservationCode.value}? This records payment only — it does NOT perform guest check-in and reservation status will remain confirmed.`;
});

onMounted(async () => {
  const flash = store.consumeFlashToast();
  if (flash) showToast(flash.message, flash.variant);
  await refreshReservation();
});

onUnmounted(() => {
  if (toastTimer) clearTimeout(toastTimer);
});

async function refreshReservation(): Promise<void> {
  const loaded = await store.fetchReservationById(route.params.id);
  roomImageUrl.value = '';
  if (loaded?.roomId) {
    try {
      const room = await roomService.getById(loaded.roomId);
      if (room?.roomTypeId) {
        const roomType = await roomTypeService.getById(room.roomTypeId);
        roomImageUrl.value = roomType.imageUrl;
      }
    } catch {
      // Keep placeholder when room image metadata is unavailable.
    }
  }
}

function openPaymentModal(kind: 'deposit' | 'remaining'): void {
  if (kind === 'deposit' && !canPayDeposit.value) return;
  if (kind === 'remaining' && !canPayRemaining.value) return;
  paymentModal.value = kind;
  paymentMethod.value = 'cash';
  transactionReference.value = '';
  paymentError.value = '';
  paymentFieldErrors.value = {};
  paymentConfirmOpen.value = false;
}

function closePaymentModal(): void {
  if (store.paymentSubmitting) return;
  paymentConfirmOpen.value = false;
  paymentModal.value = null;
  paymentError.value = '';
  paymentFieldErrors.value = {};
}

function requestPaymentConfirmation(): void {
  if (!reservation.value || !paymentModal.value || store.paymentSubmitting) return;
  paymentError.value = '';
  paymentFieldErrors.value = {};
  paymentConfirmOpen.value = true;
}

async function confirmPayment(): Promise<void> {
  if (!reservation.value || !paymentModal.value || store.paymentSubmitting) return;
  paymentError.value = '';
  paymentFieldErrors.value = {};

  try {
    const result =
      paymentModal.value === 'deposit'
        ? await store.recordDepositPayment(
            reservation.value.id,
            paymentMethod.value,
            transactionReference.value
          )
        : await store.recordRemainingPayment(
            reservation.value.id,
            paymentMethod.value,
            transactionReference.value
          );

    paymentConfirmOpen.value = false;
    paymentModal.value = null;
    transactionReference.value = '';
    showToast(result.message, 'success');
  } catch (error) {
    paymentConfirmOpen.value = false;
    if (error instanceof ApiRequestError) {
      paymentError.value = error.message;
      paymentFieldErrors.value = error.validationErrors;
    } else {
      paymentError.value =
        error instanceof Error ? error.message : 'Could not record the payment.';
    }
    showToast(paymentError.value, 'error');
  }
}

async function confirmCancellation(): Promise<void> {
  if (!reservation.value || cancelBusy.value) return;
  cancelBusy.value = true;
  actionError.value = '';
  try {
    await store.cancelReservation(reservation.value.id);
    cancelDialogOpen.value = false;
    await refreshReservation();
    showToast('Reservation cancelled. Existing payment history is preserved.', 'success');
  } catch (error) {
    actionError.value =
      error instanceof Error ? error.message : 'Could not cancel this reservation.';
    showToast(actionError.value, 'error');
  } finally {
    cancelBusy.value = false;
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
        <span class="font-medium text-[#426451]">Reservation Details</span>
      </nav>

      <header class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p class="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#56806A]">
            Reservation management
          </p>
          <h1 class="mt-1 text-2xl font-semibold tracking-tight sm:text-[28px]">
            Reservation Details
          </h1>
          <p class="mt-1 text-sm text-[#6B7280]">
            Review guest, stay, room, payment summary, and payment history.
          </p>
        </div>
        <RouterLink
          :to="paths.list"
          class="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-lg border border-[#DCE6DC] bg-white px-3.5 py-2.5 text-sm font-semibold transition hover:bg-[#F4F8F1] sm:w-auto"
        >
          <ArrowLeft :size="16" />
          Back to Reservations
        </RouterLink>
      </header>

      <div
        v-if="store.loadingDetail"
        class="rounded-xl border border-[#E3EBE5] bg-white p-8 text-center text-sm text-[#6B7280]"
        aria-live="polite"
      >
        Loading reservation details...
      </div>

      <div
        v-else-if="store.detailError"
        class="rounded-xl border border-[#FECACA] bg-white p-8 text-center"
        role="alert"
      >
        <p class="text-sm font-medium text-[#991B1B]">{{ store.detailError }}</p>
        <button
          type="button"
          class="mt-4 inline-flex items-center gap-2 rounded-lg border border-[#DCE6DC] bg-white px-4 py-2 text-sm font-medium text-[#183B30] hover:bg-[#F4F8F1]"
          @click="refreshReservation"
        >
          <RefreshCw :size="15" /> Try again
        </button>
      </div>

      <div
        v-else-if="!reservation"
        class="rounded-xl border border-dashed border-[#DCE6DC] bg-white px-5 py-14 text-center shadow-sm"
      >
        <ClipboardList :size="32" class="mx-auto text-[#9BAAA0]" />
        <h2 class="mt-3 text-base font-semibold">Reservation not found</h2>
        <p class="mt-1 text-sm text-[#6B7280]">
          It may not exist or the link may be incorrect.
        </p>
        <RouterLink
          :to="paths.list"
          class="mt-4 inline-flex rounded-lg bg-[#174A3A] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#103F31]"
        >
          Return to reservations
        </RouterLink>
      </div>

      <template v-else>
        <!-- Header card with code, separated statuses, and actions -->
        <section class="rounded-xl border border-[#E3EBE5] bg-white p-4 shadow-[0_4px_16px_rgba(24,59,48,0.035)] sm:p-6">
          <div class="flex flex-wrap items-center justify-between gap-4">
            <div class="min-w-0">
              <p class="text-[11px] font-semibold uppercase tracking-wider text-[#88948D]">
                Reservation Code
              </p>
              <p class="mt-1 break-all font-mono text-xl font-semibold text-[#174A3A]">
                {{ reservationCode }}
              </p>
            </div>
            <div class="flex min-w-0 flex-wrap items-center gap-2 sm:gap-3">
              <div class="flex items-center gap-1.5">
                <span class="text-xs text-[#88948D]">Reservation:</span>
                <ReservationStatus
                  :status="reservation.status"
                  :raw-status="reservation.rawStatus"
                />
              </div>
              <div class="flex items-center gap-1.5">
                <span class="text-xs text-[#88948D]">Payment:</span>
                <PaymentStatusBadge
                  :status="reservation.paymentStatus"
                  :raw-status="reservation.rawPaymentStatus"
                />
              </div>
              <span v-if="reservation.createdAt" class="break-words text-xs text-[#6B7280]">
                Created {{ formatDisplayDate(reservation.createdAt, 'long') }}
              </span>
            </div>
          </div>

          <div class="mt-5 flex w-full flex-col gap-2 border-t border-[#E7EEE7] pt-4 sm:flex-row sm:flex-wrap sm:justify-end">
            <button
              v-if="canPayDeposit"
              type="button"
              :disabled="store.paymentSubmitting"
              class="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#174A3A] px-3.5 py-2 text-sm font-medium text-white transition hover:bg-[#103F31] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              @click="openPaymentModal('deposit')"
            >
              <CreditCard :size="16" />
              Record Deposit (30%)
            </button>
            <button
              v-if="canPayRemaining"
              type="button"
              :disabled="store.paymentSubmitting"
              class="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#174A3A] px-3.5 py-2 text-sm font-medium text-white transition hover:bg-[#103F31] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              @click="openPaymentModal('remaining')"
            >
              <CreditCard :size="16" />
              Record Remaining (70%)
            </button>
            <RouterLink
              v-if="canModify"
              :to="paths.edit(reservation.id)"
              class="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#DCE6DC] bg-white px-3.5 py-2 text-sm font-medium text-[#183B30] transition hover:bg-[#F4F8F1] sm:w-auto"
            >
              <Pencil :size="15" />
              Edit
            </RouterLink>
            <button
              v-if="canModify"
              type="button"
              :disabled="cancelBusy"
              class="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#FECACA] bg-white px-3.5 py-2 text-sm font-medium text-[#B42323] transition hover:bg-[#FEF2F2] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              @click="cancelDialogOpen = true"
            >
              <Ban :size="15" />
              Cancel
            </button>
          </div>

          <p v-if="actionError" role="alert" class="mt-3 text-right text-sm text-[#991B1B]">
            {{ actionError }}
          </p>
        </section>

        <!-- A. Reservation Information, B. Room Information, C. Payment Summary -->
        <div class="grid gap-5 md:grid-cols-2">
          <section class="rounded-xl border border-[#E3EBE5] bg-white p-5 shadow-[0_4px_16px_rgba(24,59,48,0.035)]">
            <div class="flex items-center gap-2">
              <UserRound :size="18" class="text-[#24634B]" />
              <h2 class="font-semibold">Guest Information</h2>
            </div>
            <dl class="mt-4 space-y-3 text-sm">
              <div>
                <dt class="text-xs text-[#88948D]">Guest Name</dt>
                <dd class="mt-0.5 font-medium">{{ reservation.guestName }}</dd>
              </div>
              <div>
                <dt class="text-xs text-[#88948D]">Guest Email</dt>
                <dd class="mt-0.5 break-all font-medium">{{ reservation.email || '—' }}</dd>
              </div>
              <div>
                <dt class="text-xs text-[#88948D]">Guest Phone</dt>
                <dd class="mt-0.5 font-medium">{{ reservation.phone || '—' }}</dd>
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
                <dt class="text-xs text-[#88948D]">Check-in Date</dt>
                <dd class="mt-0.5 font-medium">{{ formatDisplayDate(reservation.checkIn, 'long') }}</dd>
              </div>
              <div>
                <dt class="text-xs text-[#88948D]">Check-out Date</dt>
                <dd class="mt-0.5 font-medium">{{ formatDisplayDate(reservation.checkOut, 'long') }}</dd>
              </div>
              <div>
                <dt class="text-xs text-[#88948D]">Nights</dt>
                <dd class="mt-0.5 font-medium">{{ nights }}</dd>
              </div>
              <div>
                <dt class="text-xs text-[#88948D]">Guests</dt>
                <dd class="mt-0.5 font-medium">
                  {{ reservation.adults }} adults · {{ reservation.children }} children
                </dd>
              </div>
            </dl>
          </section>

          <section class="rounded-xl border border-[#E3EBE5] bg-white p-5 shadow-[0_4px_16px_rgba(24,59,48,0.035)]">
            <div class="flex items-center gap-2">
              <BedDouble :size="18" class="text-[#24634B]" />
              <h2 class="font-semibold">Room Information</h2>
            </div>
            <div class="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr] sm:items-center">
              <div class="overflow-hidden rounded-xl">
                <img
                  v-if="roomImageUrl"
                  :src="roomImageUrl"
                  :alt="`${reservation.roomType} room`"
                  class="aspect-[4/3] max-h-40 w-full rounded-xl object-cover"
                  @error="roomImageUrl = ''"
                />
                <div
                  v-else
                  role="img"
                  aria-label="No room image available"
                  class="flex aspect-[4/3] max-h-40 items-center justify-center gap-1.5 rounded-xl bg-[#EFF5F0] p-3 text-center text-xs font-medium leading-tight text-[#56806A]"
                >
                  <BedDouble :size="19" :stroke-width="1.7" class="shrink-0" />
                  <span>No room image available</span>
                </div>
              </div>
              <dl class="grid gap-3 text-sm">
                <div>
                  <dt class="text-xs text-[#88948D]">Room Details</dt>
                  <dd class="mt-0.5 font-medium">Room {{ reservation.roomNumber }}</dd>
                </div>
                <div>
                  <dt class="text-xs text-[#88948D]">Room Type</dt>
                  <dd class="mt-0.5 font-medium">{{ reservation.roomType }}</dd>
                </div>
                <div v-if="reservation.nightlyRate !== undefined && reservation.nightlyRate > 0">
                  <dt class="text-xs text-[#88948D]">Base Nightly Rate</dt>
                  <dd class="mt-0.5 font-medium tabular-nums">
                    {{ formatCurrency(reservation.nightlyRate) }}
                  </dd>
                </div>
              </dl>
            </div>
          </section>

          <section class="rounded-xl border border-[#E3EBE5] bg-white p-5 shadow-[0_4px_16px_rgba(24,59,48,0.035)]">
            <div class="flex items-center gap-2">
              <CreditCard :size="18" class="text-[#24634B]" />
              <h2 class="font-semibold">Payment Summary</h2>
            </div>
            <dl class="mt-4 space-y-3 text-sm">
              <div class="flex min-w-0 justify-between gap-3">
                <dt class="text-[#6B7280]">Total Price</dt>
                <dd class="max-w-[60%] break-words text-right font-semibold tabular-nums text-[#174A3A]">
                  {{ formatCurrency(reservation.totalPrice) }}
                </dd>
              </div>
              <div class="flex min-w-0 justify-between gap-3">
                <dt class="text-[#6B7280]">Deposit Amount</dt>
                <dd class="max-w-[60%] break-words text-right font-medium tabular-nums">
                  {{ formatCurrency(reservation.depositAmount) }}
                </dd>
              </div>
              <div class="flex min-w-0 justify-between gap-3">
                <dt class="text-[#6B7280]">Deposit Due</dt>
                <dd class="max-w-[60%] break-words text-right font-medium tabular-nums">
                  {{ formatCurrency(reservation.depositDue) }}
                </dd>
              </div>
              <div class="flex min-w-0 justify-between gap-3">
                <dt class="text-[#6B7280]">Remaining Amount</dt>
                <dd class="max-w-[60%] break-words text-right font-medium tabular-nums">
                  {{ formatCurrency(reservation.remainingAmount) }}
                </dd>
              </div>
              <div class="flex min-w-0 flex-wrap items-center justify-between gap-3 border-t border-[#E7EEE7] pt-3">
                <dt class="text-[#6B7280]">Payment Status</dt>
                <dd>
                  <PaymentStatusBadge
                    :status="reservation.paymentStatus"
                    :raw-status="reservation.rawPaymentStatus"
                  />
                </dd>
              </div>
            </dl>
          </section>

          <section class="rounded-xl border border-[#E3EBE5] bg-white p-5 shadow-[0_4px_16px_rgba(24,59,48,0.035)] md:col-span-2">
            <h2 class="font-semibold">Special Requests</h2>
            <p class="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#6B7280]">
              {{ reservation.specialRequests.trim() || 'No special requests' }}
            </p>
          </section>
        </div>

        <!-- D. Payment History -->
        <section class="rounded-xl border border-[#E3EBE5] bg-white p-5 shadow-[0_4px_16px_rgba(24,59,48,0.035)]">
          <div class="flex items-center justify-between">
            <h2 class="font-semibold">Payment History</h2>
            <span class="text-xs text-[#6B7280]">
              {{ reservation.payments.length }}
              {{ reservation.payments.length === 1 ? 'record' : 'records' }}
            </span>
          </div>
          <div
            v-if="!reservation.payments.length"
            class="mt-4 rounded-lg bg-[#F8FAF7] p-4 text-sm text-[#6B7280]"
          >
            No payment records yet.
          </div>
          <div v-else>
            <div class="mt-4 space-y-3 sm:hidden">
              <article
                v-for="(payment, index) in reservation.payments"
                :key="payment.id ?? `${payment.paidAt}-${index}`"
                class="min-w-0 rounded-lg border border-[#E3EBE5] bg-[#FCFDFC] p-4"
              >
                <div class="flex items-start justify-between gap-3 border-b border-[#EEF2EE] pb-3">
                  <div class="min-w-0">
                    <p class="text-xs text-[#88948D]">Payment Type</p>
                    <p class="mt-0.5 font-semibold text-[#183B30]">{{ formatPaymentType(payment.type) }}</p>
                  </div>
                  <p class="max-w-[55%] break-words text-right font-semibold tabular-nums text-[#174A3A]">{{ formatCurrency(payment.amount) }}</p>
                </div>
                <dl class="mt-3 grid grid-cols-2 gap-x-3 gap-y-3 text-sm">
                  <div><dt class="text-xs text-[#88948D]">Payment Method</dt><dd class="mt-0.5">{{ formatPaymentMethod(payment.method) }}</dd></div>
                  <div><dt class="text-xs text-[#88948D]">Payment Date and Time</dt><dd class="mt-0.5 break-words text-[#6B7280]">{{ formatDisplayDateTime(payment.paidAt) }}</dd></div>
                  <div class="min-w-0"><dt class="text-xs text-[#88948D]">Transaction Reference</dt><dd class="mt-0.5 break-all font-mono text-xs text-[#6B7280]">{{ payment.transactionReference || '—' }}</dd></div>
                  <div class="min-w-0"><dt class="text-xs text-[#88948D]">Recorded By</dt><dd class="mt-0.5 break-words text-[#6B7280]">{{ payment.adminName || '—' }}</dd></div>
                </dl>
              </article>
            </div>
            <div class="mt-4 hidden overflow-x-auto sm:block">
            <table class="w-full min-w-[760px] text-left text-sm">
              <thead class="border-b border-[#EEF2EE] text-[11px] font-semibold uppercase tracking-wide text-[#88948D]">
                <tr>
                  <th class="py-2.5 pr-4">Payment Type</th>
                  <th class="py-2.5 pr-4">Amount</th>
                  <th class="py-2.5 pr-4">Payment Method</th>
                  <th class="py-2.5 pr-4">Transaction Reference</th>
                  <th class="py-2.5 pr-4">Payment Date</th>
                  <th class="py-2.5">Recorded By</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#EEF2EE]">
                <tr
                  v-for="(payment, index) in reservation.payments"
                  :key="payment.id ?? `${payment.paidAt}-${index}`"
                >
                  <td class="py-3 pr-4 font-medium text-[#183B30]">
                    {{ formatPaymentType(payment.type) }}
                  </td>
                  <td class="py-3 pr-4 font-medium tabular-nums">
                    {{ formatCurrency(payment.amount) }}
                  </td>
                  <td class="py-3 pr-4 text-[#6B7280]">
                    {{ formatPaymentMethod(payment.method) }}
                  </td>
                  <td class="py-3 pr-4 font-mono text-xs text-[#6B7280]">
                    {{ payment.transactionReference || '—' }}
                  </td>
                  <td class="py-3 pr-4 whitespace-nowrap text-[#6B7280]">
                    {{ formatDisplayDateTime(payment.paidAt) }}
                  </td>
                  <td class="py-3 text-[#6B7280]">
                    {{ payment.adminName || '—' }}
                  </td>
                </tr>
              </tbody>
            </table>
            </div>
          </div>
        </section>
      </template>
    </div>

    <!-- Cancel confirmation dialog -->
    <ReservationConfirmDialog
      :open="cancelDialogOpen"
      :busy="cancelBusy"
      title="Cancel this reservation?"
      :message="`Cancel ${reservationCode} for ${reservation?.guestName}? Its reservation status will change to cancelled, and existing payment history will be preserved.`"
      confirm-label="Cancel reservation"
      cancel-label="Keep reservation"
      variant="danger"
      @cancel="cancelDialogOpen = false"
      @confirm="confirmCancellation"
    />

    <!-- Payment method entry modal -->
    <Teleport to="body">
      <div
        v-if="paymentModal"
        class="fixed inset-0 z-40 flex items-center justify-center bg-[#0F3D2E]/50 p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="payment-dialog-title"
        @click.self="closePaymentModal"
      >
        <form
          class="w-full max-w-md space-y-4 rounded-2xl border border-[#DCE6DC] bg-white p-6 shadow-xl"
          @submit.prevent="requestPaymentConfirmation"
        >
          <div>
            <h2 id="payment-dialog-title" class="text-lg font-semibold text-[#183B30]">
              {{
                paymentModal === 'deposit'
                  ? 'Record Deposit Payment (30%)'
                  : 'Record Remaining Payment (70%)'
              }}
            </h2>
            <p class="mt-1 text-sm text-[#6B7280]">
              {{ reservationCode }} · Amount set by server:
              <strong class="font-semibold text-[#174A3A]">
                {{ formatCurrency(paymentModalAmount) }}
              </strong>
            </p>
          </div>

          <div
            v-if="paymentModal === 'remaining'"
            class="flex items-start gap-2 rounded-lg border border-[#DCE6DC] bg-[#F4F8F1] p-3 text-xs leading-5 text-[#426451]"
          >
            <Info :size="15" class="mt-0.5 shrink-0 text-[#24634B]" />
            <span>
              This records the remaining payment only. It does <strong>not</strong> perform guest check-in or change room status. Reservation status remains <strong>confirmed</strong>.
            </span>
          </div>

          <div>
            <label for="detail-payment-method" class="block text-sm font-medium text-[#183B30]">
              Payment method
            </label>
            <select
              id="detail-payment-method"
              v-model="paymentMethod"
              :disabled="store.paymentSubmitting"
              class="mt-1.5 block w-full rounded-lg border border-[#DCE6DC] bg-white p-2.5 text-sm outline-none focus:border-[#174A3A] focus:ring-2 focus:ring-[#174A3A]/10"
            >
              <option value="cash">Cash</option>
              <option value="bank_transfer">Bank Transfer</option>
            </select>
            <p
              v-if="paymentFieldErrors.payment_method?.length"
              role="alert"
              class="mt-1 text-xs text-[#B42323]"
            >
              {{ paymentFieldErrors.payment_method[0] }}
            </p>
          </div>

          <div>
            <label for="detail-transaction-ref" class="block text-sm font-medium text-[#183B30]">
              Transaction reference
              <span class="font-normal text-[#6B7280]">(optional)</span>
            </label>
            <input
              id="detail-transaction-ref"
              v-model="transactionReference"
              :disabled="store.paymentSubmitting"
              maxlength="255"
              placeholder="e.g. CASH-001 or bank reference"
              class="mt-1.5 block w-full rounded-lg border border-[#DCE6DC] bg-white p-2.5 text-sm outline-none focus:border-[#174A3A] focus:ring-2 focus:ring-[#174A3A]/10"
            />
            <p
              v-if="paymentFieldErrors.transaction_reference?.length"
              role="alert"
              class="mt-1 text-xs text-[#B42323]"
            >
              {{ paymentFieldErrors.transaction_reference[0] }}
            </p>
          </div>

          <p
            v-if="paymentError"
            role="alert"
            class="rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-3 text-sm text-[#991B1B]"
          >
            {{ paymentError }}
          </p>

          <div class="flex justify-end gap-2 pt-1">
            <button
              type="button"
              :disabled="store.paymentSubmitting"
              class="rounded-lg border border-[#DCE6DC] px-4 py-2 text-sm font-medium text-[#183B30] hover:bg-[#F4F8F1] disabled:opacity-50"
              @click="closePaymentModal"
            >
              Close
            </button>
            <button
              type="submit"
              :disabled="store.paymentSubmitting"
              class="rounded-lg bg-[#174A3A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#103F31] disabled:cursor-not-allowed disabled:opacity-60"
            >
              Continue to Confirm
            </button>
          </div>
        </form>
      </div>
    </Teleport>

    <!-- Second-step confirmation dialog before submitting payment -->
    <ReservationConfirmDialog
      :open="paymentConfirmOpen"
      :busy="store.paymentSubmitting"
      :title="
        paymentModal === 'deposit'
          ? 'Confirm deposit payment?'
          : 'Confirm remaining payment?'
      "
      :message="paymentConfirmMessage"
      confirm-label="Confirm Payment"
      cancel-label="Go Back"
      variant="primary"
      @cancel="paymentConfirmOpen = false"
      @confirm="confirmPayment"
    />

    <ReservationToast
      :message="toastMessage"
      :variant="toastVariant"
      @dismiss="toastMessage = ''"
    />
  </section>
</template>
