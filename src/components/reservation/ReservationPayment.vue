<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import {
  ArrowLeft,
  Banknote,
  BedDouble,
  CalendarDays,
  Check,
  CreditCard,
  Landmark,
  LoaderCircle,
  UserRound,
  WalletCards,
} from 'lucide-vue-next';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import { reservationService } from '../../services/reservationService';
import type { Reservation } from '../../types/reservation';
import ReservationToast from './ReservationToast.vue';

const route = useRoute();
const router = useRouter();
const reservation = ref<Reservation | null>(null);
const loading = ref(true);
const loadError = ref('');
const submitting = ref(false);
const errorMessage = ref('');
const successMessage = ref('');
const paymentMethod = ref<'cash' | 'bank_transfer'>('cash');
const transactionReference = ref('');

const depositAlreadyPaid = computed(() => (reservation.value?.depositDue ?? 0) <= 0);
const detailPath = computed(
  () => `/admin/reservation/${reservation.value?.id ?? route.params.id}`
);

onMounted(async () => {
  try {
    reservation.value = await reservationService.getById(route.params.id);
  } catch (error) {
    loadError.value = error instanceof Error
      ? error.message
      : 'Could not load this reservation.';
  } finally {
    loading.value = false;
  }
});

function formatDate(value: string): string {
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T00:00:00`)
    : new Date(value);

  if (Number.isNaN(date.getTime())) return 'Date unavailable';

  return new Intl.DateTimeFormat(undefined, {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

function formatPrice(value: number): string {
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(value);
}

async function confirmPayment(): Promise<void> {
  if (!reservation.value || submitting.value || depositAlreadyPaid.value) return;

  submitting.value = true;
  errorMessage.value = '';

  try {
    await reservationService.recordDeposit(
      reservation.value.id,
      paymentMethod.value,
      transactionReference.value
    );
    successMessage.value = 'Deposit payment recorded successfully.';
    await router.replace(detailPath.value);
  } catch (error) {
    errorMessage.value = error instanceof Error
      ? error.message
      : 'Could not record the deposit payment. Please try again.';
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <section class="min-h-full bg-[#F4F8F1] px-4 py-5 text-[#183B30] sm:px-6 lg:py-7">
    <div class="mx-auto max-w-6xl space-y-5">
      <!-- Breadcrumb -->
      <nav aria-label="Breadcrumb" class="text-xs text-[#88948D]">
        <RouterLink to="/admin/dashboard" class="hover:text-[#174A3A]">
          Dashboard
        </RouterLink>
        <span class="mx-2">/</span>
        <RouterLink to="/admin/reservation" class="hover:text-[#174A3A]">
          Reservations
        </RouterLink>
        <span class="mx-2">/</span>
        <span class="font-medium text-[#426451]">Payment</span>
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
            Review your stay and choose how to record the deposit.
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
        v-if="loading"
        class="rounded-2xl border border-[#E3EBE5] bg-white p-8 text-center text-sm text-[#6B7280]"
        aria-live="polite"
      >
        <LoaderCircle :size="20" class="mx-auto mb-2 animate-spin" />
        Loading reservation details...
      </div>
      <div
        v-else-if="loadError"
        role="alert"
        class="rounded-2xl border border-[#FECACA] bg-white p-5 text-sm text-[#991B1B]"
      >
        {{ loadError }}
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
                  {{ reservation.reservationCode || `RES-${String(reservation.id).padStart(4, '0')}` }}
                </h2>
              </div>
              <span class="rounded-full bg-[#FFF7E8] px-3 py-1.5 text-xs font-semibold text-[#9A6700]">
                {{ reservation.status }}
              </span>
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
                  <p class="mt-0.5 text-sm font-semibold">{{ formatDate(reservation.checkIn) }}</p>
                </div>
              </div>
              <div class="flex items-start gap-2.5">
                <CalendarDays :size="17" class="mt-0.5 shrink-0 text-[#56806A]" />
                <div>
                  <p class="text-[11px] font-medium text-[#88948D]">Check-out</p>
                  <p class="mt-0.5 text-sm font-semibold">{{ formatDate(reservation.checkOut) }}</p>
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
              <p class="mt-0.5 text-3xl font-semibold tracking-tight">
                {{ formatPrice(reservation.totalPrice) }}
              </p>
            </div>

            <dl class="space-y-3 p-5 text-sm sm:p-6">
              <div class="flex justify-between gap-4">
                <dt class="text-[#6B7280]">Deposit (30%)</dt>
                <dd class="w-28 shrink-0 text-right font-semibold tabular-nums">
                  {{ formatPrice(reservation.depositAmount ?? 0) }}
                </dd>
              </div>
              <div
                  class="flex justify-between gap-4 rounded-xl  px-0 py-3"
                >
                  <dt class="font-medium text-[#426451]">
                    Deposit due now
                  </dt>
                  <dd class="w-28 shrink-0 text-right font-bold tabular-nums text-[#174A3A]">
                    {{ formatPrice(reservation.depositDue ?? 0) }}
                  </dd>
                </div>
              <div class="flex justify-between gap-4">
                <dt class="text-[#6B7280]">Remaining (70%)</dt>
                <dd class="font-semibold">{{ formatPrice(reservation.remainingAmount ?? 0) }}</dd>
              </div>
              <div class="flex justify-between gap-4 border-t border-[#EAF0EA] pt-3">
                <dt class="text-[#6B7280]">Payment status</dt>
                <dd class="font-semibold text-[#426451]">
                  {{ reservation.paymentStatus || 'Unknown' }}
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
                Select the payment method used for this deposit.
              </p>
            </div>
            <p
              v-if="!depositAlreadyPaid"
              class="rounded-lg bg-[#F4F8F1] px-3 py-2 text-sm font-semibold text-[#174A3A]"
            >
              Amount due <span class="ml-1">{{ formatPrice(reservation.depositDue ?? 0) }}</span>
            </p>
          </div>

          <p
            v-if="depositAlreadyPaid"
            class="mt-4 rounded-xl border border-[#CDE7D2] bg-[#F0F7F0] p-4 text-sm text-[#287A45]"
            role="status"
          >
            The deposit is already paid. No additional deposit payment can be recorded.
          </p>

          <form v-else class="mt-4 space-y-4" @submit.prevent="confirmPayment">
            <fieldset>
              <legend class="mb-2 text-sm font-medium">Payment method</legend>
              <div class="grid gap-3 sm:grid-cols-2">
                <label
                  class="relative flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 transition"
                  :class="paymentMethod === 'cash'
                    ? 'border-[#4B8060] bg-[#F2F7F1] ring-1 ring-[#4B8060]'
                    : 'border-[#E1EAE1] hover:border-[#A8C8AF] hover:bg-[#FAFCF9]'"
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
                  :class="paymentMethod === 'bank_transfer'
                    ? 'border-[#4B8060] bg-[#F2F7F1] ring-1 ring-[#4B8060]'
                    : 'border-[#E1EAE1] hover:border-[#A8C8AF] hover:bg-[#FAFCF9]'"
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
            </fieldset>

            <label class="block max-w-xl text-sm font-medium">
              Transaction reference <span class="font-normal text-[#6B7280]">(optional)</span>
              <input
                v-model="transactionReference"
                maxlength="255"
                placeholder="Enter transfer reference, if available"
                class="mt-1.5 block w-full rounded-lg border border-[#DCE6DC] bg-white px-3.5 py-2.5 text-sm outline-none transition placeholder:text-[#A0AAA3] focus:border-[#4B8060] focus:ring-2 focus:ring-[#4B8060]/15"
              />
            </label>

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
                :disabled="submitting"
                class="rounded-lg border border-[#D6E1D7] px-5 py-2.5 text-sm font-semibold text-[#426451] transition hover:bg-[#F4F8F1] disabled:opacity-60"
                @click="router.push(detailPath)"
              >
                Skip Payment
              </button>
              <button
                type="submit"
                :disabled="submitting"
                class="inline-flex items-center justify-center gap-2 rounded-lg bg-[#174A3A] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#103F31] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <LoaderCircle v-if="submitting" :size="17" class="animate-spin" />
                {{ submitting
                  ? 'Processing...'
                  : `Confirm Deposit Payment · ${formatPrice(reservation.depositDue ?? 0)}` }}
              </button>
            </div>
          </form>

          <div v-if="depositAlreadyPaid" class="mt-4 flex justify-end">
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

    <ReservationToast :message="successMessage" @dismiss="successMessage = ''" />
  </section>
</template>
