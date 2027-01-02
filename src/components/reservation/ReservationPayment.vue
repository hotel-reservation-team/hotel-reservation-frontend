<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import {
  Banknote,
  BedDouble,
  CalendarDays,
  Check,
  CreditCard,
  Landmark,
  LoaderCircle,
  RefreshCw,
  UserRound,
  WalletCards,
} from 'lucide-vue-next';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import { useReservationStore, type ToastVariant } from '../../stores/reservationStore';
import { ApiRequestError } from '../../services/apiError';
import type { PaymentMethod } from '../../types/payment';
import {
  formatCurrency,
  formatDisplayDate,
  formatPaymentMethod,
  getDisplayReservationCode,
} from '../../utils/reservationFormat';
import ReservationStatus from './ReservationStatus.vue';
import { getReservationPaths } from '../../utils/reservationPaths';
import PaymentStatusBadge from './PaymentStatusBadge.vue';
import ReservationConfirmDialog from './ReservationConfirmDialog.vue';
import ReservationToast from './ReservationToast.vue';

const route = useRoute();
const router = useRouter();
const store = useReservationStore();
const paths = computed(() => getReservationPaths(route.path));

const reservation = computed(() => store.currentReservation);
const errorMessage = ref('');
const fieldErrors = ref<Record<string, string[]>>({});
const paymentMethod = ref<PaymentMethod>('cash');
const transactionReference = ref('');
const confirmDialogOpen = ref(false);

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

const depositAlreadyPaid = computed(() => (reservation.value?.depositDue ?? 0) <= 0);
const isCancelled = computed(
  () => reservation.value?.status === 'cancelled' || Boolean(reservation.value?.rawStatus)
);
const canPayDeposit = computed(
  () => Boolean(reservation.value) && !isCancelled.value && !depositAlreadyPaid.value
);

const detailPath = computed(() => paths.value.detail(reservation.value?.id ?? String(route.params.id)));

const confirmMessage = computed(() => {
  if (!reservation.value) return '';
  const refNote = transactionReference.value.trim()
    ? ` (Ref: ${transactionReference.value.trim()})`
    : '';
  return `Record the 30% deposit payment of ${formatCurrency(reservation.value.depositDue)} via ${formatPaymentMethod(paymentMethod.value)}${refNote} for ${reservationCode.value}? The server automatically uses deposit_due and updates the reservation and payment statuses.`;
});

async function loadReservation(): Promise<void> {
  await store.fetchReservationById(route.params.id);
}

onMounted(async () => {
  const flash = store.consumeFlashToast();
  if (flash) showToast(flash.message, flash.variant);
  await loadReservation();
});

onUnmounted(() => {
  if (toastTimer) clearTimeout(toastTimer);
});

function requestConfirmation(): void {
  if (!canPayDeposit.value || store.paymentSubmitting) return;
  errorMessage.value = '';
  fieldErrors.value = {};
  confirmDialogOpen.value = true;
}

async function confirmPayment(): Promise<void> {
  if (!reservation.value || !canPayDeposit.value || store.paymentSubmitting) return;

  errorMessage.value = '';
  fieldErrors.value = {};

  try {
    const result = await store.recordDepositPayment(
      reservation.value.id,
      paymentMethod.value,
      transactionReference.value
    );
    confirmDialogOpen.value = false;
    store.setFlashToast(result.message, 'success');
    await router.replace(detailPath.value);
  } catch (error) {
    confirmDialogOpen.value = false;
    if (error instanceof ApiRequestError) {
      errorMessage.value = error.message;
      fieldErrors.value = error.validationErrors;
    } else {
      errorMessage.value =
        error instanceof Error
          ? error.message
          : 'Could not record the deposit payment. Please try again.';
    }
    showToast(errorMessage.value, 'error');
  }
}
</script>

<template>
  <section class="min-h-full bg-[#F4F8F1] px-4 py-5 text-[#183B30] sm:px-6 lg:py-7">
    <div class="mx-auto max-w-6xl space-y-5">
      <!-- Breadcrumb -->
      <nav aria-label="Breadcrumb" class="text-xs text-[#88948D]">
        <RouterLink :to="paths.dashboard" class="hover:text-[#174A3A]">
          Dashboard
        </RouterLink>
        <span class="mx-2">/</span>
        <RouterLink :to="paths.list" class="hover:text-[#174A3A]">
          Reservations
        </RouterLink>
        <span class="mx-2">/</span>
        <span class="font-medium text-[#426451]">Deposit Payment</span>
      </nav>

      <!-- Header and progress -->
      <header
        class="flex flex-col gap-4 border-b border-[#DCE6DC] pb-5 sm:flex-row sm:items-end sm:justify-between"
      >
        <div>
          <p class="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#56806A]">
            Serey Hotel Reservation
          </p>
          <h1 class="mt-1 text-2xl font-semibold tracking-tight text-[#143B2D] sm:text-3xl">
            Complete Your Reservation
          </h1>
          <p class="mt-1 text-sm text-[#6B7280]">
            Review the stay summary and record the 30% deposit payment.
          </p>
        </div>

        <ol
          aria-label="Reservation progress"
          class="flex w-full max-w-md items-center text-xs sm:w-auto sm:min-w-[340px]"
        >
          <li class="flex items-center gap-2 whitespace-nowrap font-medium text-[#287A45]">
            <span class="flex h-7 w-7 items-center justify-center rounded-full bg-[#E8F3EA]">
              <Check :size="15" />
            </span>
            <span>Reservation</span>
          </li>
          <li aria-hidden="true" class="mx-2 h-px flex-1 bg-[#A8C8AF] sm:mx-3" />
          <li class="flex items-center gap-2 whitespace-nowrap font-semibold text-[#174A3A]">
            <span class="flex h-7 w-7 items-center justify-center rounded-full bg-[#174A3A] text-white">
              2
            </span>
            <span>Payment</span>
          </li>
          <li aria-hidden="true" class="mx-2 h-px flex-1 bg-[#DCE6DC] sm:mx-3" />
          <li class="flex items-center gap-2 whitespace-nowrap text-[#9BAAA0]">
            <span class="flex h-7 w-7 items-center justify-center rounded-full border border-[#DCE6DC] bg-white">
              3
            </span>
            <span>Confirmation</span>
          </li>
        </ol>
      </header>

      <!-- Loading and error states -->
      <div
        v-if="store.loadingDetail"
        class="rounded-2xl border border-[#E3EBE5] bg-white p-8 text-center text-sm text-[#6B7280]"
        aria-live="polite"
      >
        <LoaderCircle :size="20" class="mx-auto mb-2 animate-spin" />
        Loading reservation details...
      </div>
      <div
        v-else-if="store.detailError"
        role="alert"
        class="rounded-2xl border border-[#FECACA] bg-white p-6 text-center"
      >
        <p class="text-sm font-medium text-[#991B1B]">{{ store.detailError }}</p>
        <button
          type="button"
          class="mt-4 inline-flex items-center gap-2 rounded-lg border border-[#DCE6DC] bg-white px-4 py-2 text-sm font-medium text-[#183B30] hover:bg-[#F4F8F1]"
          @click="loadReservation"
        >
          <RefreshCw :size="15" /> Try again
        </button>
      </div>

      <template v-else-if="reservation">
        <div class="grid items-stretch gap-5 lg:grid-cols-2">
          <!-- Reservation information -->
          <section
            class="rounded-2xl border border-[#E1EAE1] bg-white p-5 shadow-[0_8px_24px_rgba(24,59,48,0.045)] sm:p-6"
          >
            <div class="flex flex-wrap items-start justify-between gap-3 border-b border-[#EAF0EA] pb-4">
              <div>
                <p class="text-[11px] font-semibold uppercase tracking-wider text-[#88948D]">
                  Reservation code
                </p>
                <h2 class="mt-1 font-mono text-xl font-semibold tracking-tight text-[#174A3A]">
                  {{ reservationCode }}
                </h2>
              </div>
              <div class="flex flex-wrap items-center gap-2">
                <ReservationStatus
                  :status="reservation.status"
                  :raw-status="reservation.rawStatus"
                />
                <PaymentStatusBadge
                  :status="reservation.paymentStatus"
                  :raw-status="reservation.rawPaymentStatus"
                />
              </div>
            </div>

            <div class="grid gap-x-6 gap-y-5 pt-5 sm:grid-cols-2">
              <div class="flex min-w-0 gap-3">
                <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EFF5F0] text-[#24634B]">
                  <UserRound :size="17" />
                </span>
                <div class="min-w-0">
                  <p class="text-xs text-[#88948D]">Guest</p>
                  <p class="mt-1 break-words text-sm font-semibold">{{ reservation.guestName }}</p>
                  <p class="mt-0.5 break-all text-xs text-[#6B7280]">
                    {{ reservation.email || 'Email not provided' }}
                  </p>
                </div>
              </div>

              <div class="flex min-w-0 gap-3">
                <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EFF5F0] text-[#24634B]">
                  <BedDouble :size="17" />
                </span>
                <div class="min-w-0">
                  <p class="text-xs text-[#88948D]">Room</p>
                  <p class="mt-1 text-sm font-semibold">Room {{ reservation.roomNumber }}</p>
                  <p class="mt-0.5 text-xs text-[#6B7280]">{{ reservation.roomType }}</p>
                </div>
              </div>
            </div>

            <div class="mt-5 grid gap-3 rounded-xl bg-[#F7FAF6] p-3.5 sm:grid-cols-2 sm:p-4">
              <div class="flex items-start gap-2.5">
                <CalendarDays :size="17" class="mt-0.5 shrink-0 text-[#56806A]" />
                <div>
                  <p class="text-[11px] font-medium text-[#88948D]">Check-in</p>
                  <p class="mt-0.5 text-sm font-semibold">
                    {{ formatDisplayDate(reservation.checkIn, 'long') }}
                  </p>
                </div>
              </div>
              <div class="flex items-start gap-2.5">
                <CalendarDays :size="17" class="mt-0.5 shrink-0 text-[#56806A]" />
                <div>
                  <p class="text-[11px] font-medium text-[#88948D]">Check-out</p>
                  <p class="mt-0.5 text-sm font-semibold">
                    {{ formatDisplayDate(reservation.checkOut, 'long') }}
                  </p>
                </div>
              </div>
            </div>
          </section>

          <!-- Payment summary -->
          <section
            class="overflow-hidden rounded-2xl border border-[#D8E6DA] bg-white shadow-[0_8px_24px_rgba(24,59,48,0.045)]"
          >
            <div class="bg-[#174A3A] px-5 py-4 text-white sm:px-6">
              <div class="flex items-center gap-2 text-sm font-medium text-white/80">
                <CreditCard :size="17" />
                Payment summary
              </div>
              <p class="mt-3 text-xs text-white/70">Total reservation price</p>
              <p class="mt-0.5 text-3xl font-semibold tracking-tight tabular-nums">
                {{ formatCurrency(reservation.totalPrice) }}
              </p>
            </div>

            <dl class="space-y-3 p-5 text-sm sm:p-6">
              <div class="flex justify-between gap-4">
                <dt class="text-[#6B7280]">Deposit amount (30%)</dt>
                <dd class="shrink-0 text-right font-semibold tabular-nums">
                  {{ formatCurrency(reservation.depositAmount) }}
                </dd>
              </div>
              <div class="flex justify-between gap-4 rounded-xl py-1">
                <dt class="font-medium text-[#426451]">Deposit due now</dt>
                <dd class="shrink-0 text-right font-bold tabular-nums text-[#174A3A]">
                  {{ formatCurrency(reservation.depositDue) }}
                </dd>
              </div>
              <div class="flex justify-between gap-4">
                <dt class="text-[#6B7280]">Remaining amount (70%)</dt>
                <dd class="font-semibold tabular-nums">
                  {{ formatCurrency(reservation.remainingAmount) }}
                </dd>
              </div>
              <div class="flex items-center justify-between gap-4 border-t border-[#EAF0EA] pt-3">
                <dt class="text-[#6B7280]">Payment status</dt>
                <dd>
                  <PaymentStatusBadge
                    :status="reservation.paymentStatus"
                    :raw-status="reservation.rawPaymentStatus"
                  />
                </dd>
              </div>
            </dl>
          </section>
        </div>

        <!-- Deposit payment form -->
        <section
          class="rounded-2xl border border-[#E1EAE1] bg-white p-5 shadow-[0_8px_24px_rgba(24,59,48,0.045)] sm:p-6"
        >
          <div class="flex flex-wrap items-start justify-between gap-3 border-b border-[#EAF0EA] pb-4">
            <div>
              <div class="flex items-center gap-2">
                <WalletCards :size="19" class="text-[#24634B]" />
                <h2 class="text-base font-semibold">Record deposit payment</h2>
              </div>
              <p class="mt-1 text-sm text-[#6B7280]">
                Select the payment method used for this deposit. The backend automatically applies the deposit due amount.
              </p>
            </div>
            <p
              v-if="canPayDeposit"
              class="rounded-lg bg-[#F4F8F1] px-3 py-2 text-sm font-semibold text-[#174A3A]"
            >
              Amount due
              <span class="ml-1 tabular-nums">{{ formatCurrency(reservation.depositDue) }}</span>
            </p>
          </div>

          <p
            v-if="isCancelled"
            class="mt-4 rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-4 text-sm text-[#991B1B]"
            role="status"
          >
            This reservation is cancelled. Deposit payments cannot be recorded.
          </p>

          <p
            v-else-if="depositAlreadyPaid"
            class="mt-4 rounded-xl border border-[#CDE7D2] bg-[#F0F7F0] p-4 text-sm text-[#287A45]"
            role="status"
          >
            The deposit is already paid. No additional deposit payment can be recorded.
          </p>

          <form v-else class="mt-4 space-y-4" @submit.prevent="requestConfirmation">
            <fieldset>
              <legend class="mb-2 text-sm font-medium">Payment method</legend>
              <div class="grid gap-3 sm:grid-cols-2">
                <label
                  class="relative flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 transition"
                  :class="
                    paymentMethod === 'cash'
                      ? 'border-[#4B8060] bg-[#F2F7F1] ring-1 ring-[#4B8060]'
                      : 'border-[#E1EAE1] hover:border-[#A8C8AF] hover:bg-[#FAFCF9]'
                  "
                >
                  <input
                    v-model="paymentMethod"
                    class="sr-only"
                    type="radio"
                    name="paymentMethod"
                    value="cash"
                  />
                  <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-[#24634B] shadow-sm">
                    <Banknote :size="20" :stroke-width="1.8" />
                  </span>
                  <span class="min-w-0 flex-1">
                    <span class="block text-sm font-semibold">Cash</span>
                    <span class="mt-0.5 block text-xs text-[#6B7280]">
                      Paid directly at the hotel
                    </span>
                  </span>
                  <span
                    v-if="paymentMethod === 'cash'"
                    class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#287A45] text-white"
                  >
                    <Check :size="15" :stroke-width="2.5" />
                  </span>
                </label>

                <label
                  class="relative flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 transition"
                  :class="
                    paymentMethod === 'bank_transfer'
                      ? 'border-[#4B8060] bg-[#F2F7F1] ring-1 ring-[#4B8060]'
                      : 'border-[#E1EAE1] hover:border-[#A8C8AF] hover:bg-[#FAFCF9]'
                  "
                >
                  <input
                    v-model="paymentMethod"
                    class="sr-only"
                    type="radio"
                    name="paymentMethod"
                    value="bank_transfer"
                  />
                  <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-[#24634B] shadow-sm">
                    <Landmark :size="20" :stroke-width="1.8" />
                  </span>
                  <span class="min-w-0 flex-1">
                    <span class="block text-sm font-semibold">Bank Transfer</span>
                    <span class="mt-0.5 block text-xs text-[#6B7280]">
                      Transfer to the hotel account
                    </span>
                  </span>
                  <span
                    v-if="paymentMethod === 'bank_transfer'"
                    class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#287A45] text-white"
                  >
                    <Check :size="15" :stroke-width="2.5" />
                  </span>
                </label>
              </div>
              <p
                v-if="fieldErrors.payment_method?.length"
                role="alert"
                class="mt-1.5 text-xs text-[#B42323]"
              >
                {{ fieldErrors.payment_method[0] }}
              </p>
            </fieldset>

            <div class="max-w-xl">
              <label for="payment-transaction-ref" class="block text-sm font-medium">
                Transaction reference
                <span class="font-normal text-[#6B7280]">(optional)</span>
              </label>
              <input
                id="payment-transaction-ref"
                v-model="transactionReference"
                maxlength="255"
                placeholder="e.g. CASH-001 or transfer reference"
                class="mt-1.5 block w-full rounded-lg border border-[#DCE6DC] bg-white px-3.5 py-2.5 text-sm outline-none transition placeholder:text-[#A0AAA3] focus:border-[#4B8060] focus:ring-2 focus:ring-[#4B8060]/15"
              />
              <p
                v-if="fieldErrors.transaction_reference?.length"
                role="alert"
                class="mt-1.5 text-xs text-[#B42323]"
              >
                {{ fieldErrors.transaction_reference[0] }}
              </p>
            </div>

            <p
              v-if="errorMessage"
              role="alert"
              class="rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-3 text-sm text-[#991B1B]"
            >
              {{ errorMessage }}
            </p>

            <div class="flex flex-col-reverse gap-3 border-t border-[#EAF0EA] pt-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                :disabled="store.paymentSubmitting"
                class="rounded-lg border border-[#D6E1D7] px-5 py-2.5 text-sm font-semibold text-[#426451] transition hover:bg-[#F4F8F1] disabled:opacity-60"
                @click="router.push(detailPath)"
              >
                Skip for Now
              </button>
              <button
                type="submit"
                :disabled="store.paymentSubmitting"
                class="inline-flex items-center justify-center gap-2 rounded-lg bg-[#174A3A] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#103F31] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <LoaderCircle v-if="store.paymentSubmitting" :size="17" class="animate-spin" />
                {{
                  store.paymentSubmitting
                    ? 'Processing...'
                    : `Record Deposit · ${formatCurrency(reservation.depositDue)}`
                }}
              </button>
            </div>
          </form>

          <div v-if="isCancelled || depositAlreadyPaid" class="mt-4 flex justify-end">
            <RouterLink
              :to="detailPath"
              class="inline-flex justify-center rounded-lg bg-[#174A3A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#103F31]"
            >
              View Reservation Detail
            </RouterLink>
          </div>
        </section>
      </template>
    </div>

    <ReservationConfirmDialog
      :open="confirmDialogOpen"
      :busy="store.paymentSubmitting"
      title="Confirm deposit payment?"
      :message="confirmMessage"
      confirm-label="Confirm Payment"
      cancel-label="Go Back"
      variant="primary"
      @cancel="confirmDialogOpen = false"
      @confirm="confirmPayment"
    />

    <ReservationToast
      :message="toastMessage"
      :variant="toastVariant"
      @dismiss="toastMessage = ''"
    />
  </section>
</template>
