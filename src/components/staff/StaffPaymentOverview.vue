<template>
  <section class="space-y-4" aria-labelledby="payment-overview-title">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 id="payment-overview-title" class="text-lg font-semibold text-[#183B30]">
          Payment Overview
        </h2>
        <p class="mt-1 text-xs text-[#88948D]">
          Reservation payment history and outstanding balances
        </p>
      </div>
      <RouterLink
        to="/staff/payments"
        class="inline-flex items-center gap-1.5 text-xs font-semibold text-[#24634B] hover:underline"
      >
        View All Payments <ArrowRight :size="15" />
      </RouterLink>
    </div>

    <div
      v-if="error"
      class="flex flex-col gap-3 rounded-xl border border-[#E8D7B0] bg-[#FFF9EA] px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
      role="alert"
    >
      <p class="text-sm text-[#755B22]">{{ error }}</p>
      <button
        type="button"
        class="inline-flex items-center gap-2 self-start text-xs font-semibold text-[#6C5726] hover:underline sm:self-center"
        :disabled="loading"
        @click="loadPayments"
      >
        <RefreshCw :size="14" :class="loading ? 'animate-spin' : ''" />
        Retry
      </button>
    </div>

    <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <article
        v-for="stat in statistics"
        :key="stat.label"
        class="rounded-xl border border-[#DCE6DC] bg-white p-4 shadow-sm"
      >
        <div class="flex items-center justify-between gap-3">
          <p class="text-sm font-medium text-[#6B7280]">{{ stat.label }}</p>
          <span class="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EFF5F0] text-[#24634B]">
            <component :is="stat.icon" :size="18" />
          </span>
        </div>
        <p class="mt-4 text-xl font-semibold tracking-tight text-[#183B30]">
          {{ loading ? '…' : error ? 'Unavailable' : stat.value }}
        </p>
        <p class="mt-1 text-xs text-[#88948D]">{{ stat.detail }}</p>
      </article>
    </div>

    <article class="overflow-hidden rounded-xl border border-[#DCE6DC] bg-white shadow-sm">
      <div class="border-b border-[#E7EEE7] px-4 py-4 sm:px-5">
        <h3 class="text-base font-semibold text-[#183B30]">Recent Payments</h3>
        <p class="mt-1 text-xs text-[#88948D]">Latest transactions from reservation payment history</p>
      </div>

      <div v-if="loading" class="space-y-3 p-4 sm:p-5" aria-live="polite">
        <div v-for="row in 3" :key="row" class="h-12 animate-pulse rounded-lg bg-[#F2F6F2]" />
      </div>
      <div v-else-if="!recentPayments.length" class="px-5 py-10 text-center">
        <CreditCard :size="28" class="mx-auto text-[#9BAAA0]" />
        <p class="mt-3 text-sm font-medium text-[#183B30]">No recorded payments found</p>
        <p class="mt-1 text-xs text-[#88948D]">Payment records appear here after they are returned with reservations.</p>
      </div>
      <div v-else class="overflow-x-auto">
        <table class="w-full min-w-[760px] text-left">
          <thead class="bg-[#F7F9F6] text-[11px] font-semibold uppercase tracking-wide text-[#6B7D72]">
            <tr>
              <th class="px-4 py-3 sm:px-5">Guest</th>
              <th class="px-4 py-3">Reservation</th>
              <th class="px-4 py-3">Payment Type</th>
              <th class="px-4 py-3">Amount</th>
              <th class="px-4 py-3">Payment Status</th>
              <th class="px-4 py-3 sm:px-5">Payment Date</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[#EEF2EE] text-sm">
            <tr v-for="payment in recentPayments" :key="payment.key" class="text-[#34483E]">
              <td class="px-4 py-3.5 font-medium sm:px-5">{{ payment.guest }}</td>
              <td class="px-4 py-3.5">{{ payment.reservation }}</td>
              <td class="px-4 py-3.5">{{ payment.type }}</td>
              <td class="px-4 py-3.5 font-semibold">{{ formatCurrency(payment.amount) }}</td>
              <td class="px-4 py-3.5">
                <span class="rounded-full bg-[#ECF8F0] px-2.5 py-1 text-[11px] font-semibold text-[#16804A]">
                  {{ payment.status }}
                </span>
              </td>
              <td class="px-4 py-3.5 text-xs text-[#6B7280] sm:px-5">{{ payment.date }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </article>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import {
  ArrowDownToLine,
  ArrowRight,
  Clock3,
  CreditCard,
  RefreshCw,
  Wallet,
} from 'lucide-vue-next';
import { useReservationStore } from '../../stores/reservationStore';
import type { Reservation } from '../../types/reservation';
import { formatCurrency, formatPaymentStatus } from '../../utils/reservationFormat';

interface RecentPayment {
  key: string;
  guest: string;
  reservation: string;
  type: string;
  amount: number;
  status: string;
  date: string;
  timestamp: number;
}

const store = useReservationStore();
const reservations = ref<Reservation[]>([]);
const loading = ref(false);
const error = ref('');

function isTodayTimestamp(timestamp: number): boolean {
  if (!timestamp) return false;
  const date = new Date(timestamp);
  const today = new Date();
  return date.getFullYear() === today.getFullYear()
    && date.getMonth() === today.getMonth()
    && date.getDate() === today.getDate();
}

async function loadPayments(): Promise<void> {
  if (loading.value) return;

  loading.value = true;
  error.value = '';
  const allReservations: Reservation[] = [];

  try {
    let page = 1;
    let lastPage = 1;

    do {
      await store.fetchReservations({ page, per_page: 100 });
      if (store.listError) throw new Error(store.listError);
      allReservations.push(...store.reservations);
      lastPage = store.pagination.lastPage;
      page += 1;
    } while (page <= lastPage);

    reservations.value = allReservations;
  } catch (loadError) {
    reservations.value = [];
    error.value = loadError instanceof Error
      ? loadError.message
      : 'Payment data could not be loaded.';
  } finally {
    loading.value = false;
  }
}

const allPayments = computed<RecentPayment[]>(() => reservations.value
  .flatMap((reservation) => reservation.payments.map((payment, index) => {
    const timestamp = Date.parse(payment.paidAt);
    const paymentType = payment.type.toLowerCase();
    const type = paymentType.includes('deposit')
      ? 'Deposit'
      : paymentType.includes('remaining') || paymentType.includes('balance')
        ? 'Remaining Balance'
        : payment.type;

    return {
      key: `${reservation.id}-${payment.id ?? `${payment.paidAt}-${index}`}`,
      guest: reservation.guestName,
      reservation: reservation.reservationCode || `#${reservation.id}`,
      type,
      amount: payment.amount,
      status: formatPaymentStatus(reservation.paymentStatus),
      date: payment.paidAt ? new Date(payment.paidAt).toLocaleString() : 'Date unavailable',
      timestamp: Number.isNaN(timestamp) ? 0 : timestamp,
    };
  }))
  .sort((a, b) => b.timestamp - a.timestamp));

const recentPayments = computed(() => allPayments.value.slice(0, 6));
const todayPayments = computed(() =>
  allPayments.value.filter((payment) => isTodayTimestamp(payment.timestamp))
);
const todaysRevenue = computed(() => reservations.value
  .flatMap((reservation) => reservation.payments)
  .filter((payment) => isTodayTimestamp(Date.parse(payment.paidAt)))
  .reduce((total, payment) => total + payment.amount, 0));
const depositReceived = computed(() => reservations.value
  .flatMap((reservation) => reservation.payments)
  .filter((payment) =>
    isTodayTimestamp(Date.parse(payment.paidAt)) && payment.type.toLowerCase().includes('deposit')
  )
  .reduce((total, payment) => total + payment.amount, 0));
const pendingPaymentCount = computed(() => reservations.value.filter((reservation) =>
  reservation.status !== 'cancelled' && reservation.paymentStatus !== 'paid'
).length);
const remainingBalance = computed(() => reservations.value
  .filter((reservation) => reservation.status !== 'cancelled')
  .reduce((total, reservation) => total + reservation.remainingAmount, 0));

const statistics = computed(() => [
  {
    label: "Today's Revenue",
    value: formatCurrency(todaysRevenue.value),
    detail: `${todayPayments.value.length} successful transaction(s) today`,
    icon: Wallet,
  },
  {
    label: 'Pending Payments',
    value: String(pendingPaymentCount.value),
    detail: 'Reservations with an unpaid balance',
    icon: Clock3,
  },
  {
    label: 'Deposit Received',
    value: formatCurrency(depositReceived.value),
    detail: 'Deposits recorded today',
    icon: ArrowDownToLine,
  },
  {
    label: 'Remaining Balance',
    value: formatCurrency(remainingBalance.value),
    detail: 'Outstanding across active reservations',
    icon: CreditCard,
  },
]);

onMounted(() => void loadPayments());
</script>
