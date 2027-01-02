<template>
  <div class="mx-auto w-full max-w-[1500px] space-y-5 pb-8 sm:space-y-7">
    <header class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p class="text-[11px] font-bold tracking-[0.18em] text-[#6C8C78]">FRONT DESK</p>
        <h1 class="mt-2 text-2xl font-semibold tracking-tight text-[#183B30] sm:text-3xl">
          Payment Management
        </h1>
        <p class="mt-2 text-sm text-[#6B7280]">
          Reservation balances and recorded payment history
        </p>
      </div>
      <button
        type="button"
        class="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[#DCE6DC] bg-white px-4 text-sm font-semibold text-[#315B49] hover:bg-[#F7F9F6] disabled:opacity-60"
        :disabled="loading"
        @click="loadReservations"
      >
        <RefreshCw :size="16" :class="loading ? 'animate-spin' : ''" />
        Refresh Payments
      </button>
    </header>

    <div
      v-if="error"
      class="flex flex-col gap-3 rounded-xl border border-[#F1C9C9] bg-[#FFF5F5] px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
      role="alert"
    >
      <div>
        <p class="text-sm font-semibold text-[#8F2929]">Payment data could not be loaded</p>
        <p class="mt-1 text-sm text-[#8F2929]">{{ error }}</p>
      </div>
      <button
        type="button"
        class="inline-flex items-center gap-2 self-start text-xs font-semibold text-[#8F2929] hover:underline sm:self-center"
        :disabled="loading"
        @click="loadReservations"
      >
        <RefreshCw :size="14" /> Try again
      </button>
    </div>

    <section aria-label="Payment statistics" class="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <article
        v-for="stat in statistics"
        :key="stat.label"
        class="rounded-xl border border-[#DCE6DC] bg-white p-4 shadow-sm sm:p-5"
      >
        <div class="flex items-center justify-between gap-3">
          <p class="text-sm font-medium text-[#6B7280]">{{ stat.label }}</p>
          <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFF5F0] text-[#24634B]">
            <component :is="stat.icon" :size="19" />
          </span>
        </div>
        <p class="mt-4 text-2xl font-semibold tracking-tight text-[#183B30]">
          {{ loading ? '…' : error ? 'Unavailable' : stat.value }}
        </p>
        <p class="mt-1 text-xs text-[#88948D]">{{ stat.detail }}</p>
      </article>
    </section>

    <section class="overflow-hidden rounded-xl border border-[#DCE6DC] bg-white shadow-sm">
      <div class="flex flex-col gap-3 border-b border-[#E7EEE7] p-4 sm:flex-row sm:items-end sm:justify-between sm:p-5">
        <div>
          <h2 class="text-base font-semibold text-[#183B30]">Reservation Payments</h2>
          <p class="mt-1 text-xs text-[#88948D]">
            {{ filteredReservations.length }} reservation(s) · payment methods and dates show the latest recorded transaction
          </p>
        </div>
        <label class="relative block w-full sm:max-w-xs">
          <Search :size="16" class="absolute left-3 top-1/2 -translate-y-1/2 text-[#89958E]" />
          <input
            v-model.trim="searchQuery"
            type="search"
            placeholder="Search guest or reservation"
            aria-label="Search payments"
            class="h-10 w-full rounded-lg border border-[#DCE6DC] bg-white pl-9 pr-3 text-sm text-[#183B30] outline-none focus:border-[#78A88A] focus:ring-2 focus:ring-[#E6F0E8]"
          />
        </label>
      </div>

      <p
        v-if="latestDetailsError"
        class="border-b border-[#E8D7B0] bg-[#FFF9EA] px-4 py-2 text-xs text-[#755B22]"
        role="status"
      >
        {{ latestDetailsError }}
      </p>

      <div v-if="loading" class="space-y-3 p-4 sm:p-5" aria-label="Loading payments" aria-live="polite">
        <div v-for="row in 5" :key="row" class="h-14 animate-pulse rounded-lg bg-[#F2F6F2]" />
      </div>
      <div v-else-if="!filteredReservations.length" class="px-5 py-12 text-center">
        <CreditCard :size="30" class="mx-auto text-[#9BAAA0]" />
        <h3 class="mt-3 text-sm font-semibold text-[#183B30]">
          {{ searchQuery ? 'No matching reservations' : 'No reservation payment records found' }}
        </h3>
        <p class="mt-1 text-sm text-[#6B7280]">
          {{ searchQuery ? 'Try a different guest name or reservation number.' : 'Reservations returned by the backend will appear here.' }}
        </p>
      </div>

      <div v-else>
        <div class="space-y-3 p-4 sm:hidden">
          <article
            v-for="reservation in pageReservations"
            :key="reservation.id"
            class="rounded-xl border border-[#E3EBE5] p-4"
          >
            <div class="flex items-start justify-between gap-3">
              <div class="min-w-0">
                <p class="truncate text-sm font-semibold text-[#183B30]">{{ reservation.guestName }}</p>
                <p class="mt-1 text-xs text-[#88948D]">
                  #{{ reservation.id }} · {{ reservation.reservationCode || 'No reservation number' }}
                </p>
              </div>
              <span :class="statusClass(reservation.paymentStatus)" class="shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold">
                {{ formatPaymentStatus(reservation.paymentStatus) }}
              </span>
            </div>
            <dl class="mt-4 grid grid-cols-2 gap-x-3 gap-y-3 text-sm">
              <div><dt class="text-xs text-[#88948D]">Room</dt><dd class="mt-0.5">{{ reservation.roomNumber }}</dd></div>
              <div><dt class="text-xs text-[#88948D]">Total price</dt><dd class="mt-0.5">{{ formatCurrency(reservation.totalPrice) }}</dd></div>
              <div><dt class="text-xs text-[#88948D]">Deposit amount</dt><dd class="mt-0.5">{{ formatCurrency(reservation.depositAmount) }}</dd></div>
              <div><dt class="text-xs text-[#88948D]">Remaining</dt><dd class="mt-0.5 font-semibold">{{ formatCurrency(reservation.remainingAmount) }}</dd></div>
              <div><dt class="text-xs text-[#88948D]">Latest method</dt><dd class="mt-0.5">{{ loadingLatestDetails && !reservationDetails[reservation.id] ? 'Loading…' : latestPayment(reservation)?.method ? formatPaymentMethod(latestPayment(reservation)?.method) : '—' }}</dd></div>
              <div><dt class="text-xs text-[#88948D]">Latest payment</dt><dd class="mt-0.5">{{ loadingLatestDetails && !reservationDetails[reservation.id] ? 'Loading…' : latestPayment(reservation)?.paidAt ? formatDisplayDateTime(latestPayment(reservation)!.paidAt) : '—' }}</dd></div>
            </dl>
            <div class="mt-4 flex flex-wrap gap-2 border-t border-[#EEF2EE] pt-3">
              <RouterLink :to="`/staff/reservations/${reservation.id}`" class="rounded-lg border border-[#DCE6DC] px-3 py-2 text-xs font-semibold text-[#315B49] hover:bg-[#F7F9F6]">
                Payment history
              </RouterLink>
              <RouterLink v-if="canRecordDeposit(reservation)" :to="`/staff/reservations/${reservation.id}`" class="rounded-lg bg-[#174A3A] px-3 py-2 text-xs font-semibold text-white hover:bg-[#103F31]">
                Record deposit
              </RouterLink>
              <RouterLink v-if="canCollectBalance(reservation)" to="/staff/check-in" class="rounded-lg bg-[#174A3A] px-3 py-2 text-xs font-semibold text-white hover:bg-[#103F31]">
                Check-in payment
              </RouterLink>
            </div>
          </article>
        </div>

        <div class="hidden overflow-x-auto sm:block">
          <table class="w-full min-w-[1120px] text-left">
            <thead class="bg-[#F7F9F6] text-[11px] font-semibold uppercase tracking-wide text-[#6B7D72]">
              <tr>
                <th class="px-4 py-3">Reservation ID</th>
                <th class="px-4 py-3">Guest</th>
                <th class="px-4 py-3">Room</th>
                <th class="px-4 py-3">Total Price</th>
                <th class="px-4 py-3">Deposit</th>
                <th class="px-4 py-3">Remaining</th>
                <th class="px-4 py-3">Payment Status</th>
                <th class="px-4 py-3">Latest Method</th>
                <th class="px-4 py-3">Latest Payment</th>
                <th class="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#EEF2EE] text-sm text-[#34483E]">
              <tr v-for="reservation in pageReservations" :key="reservation.id">
                <td class="px-4 py-3.5 font-medium text-[#174A3A]">#{{ reservation.id }}</td>
                <td class="px-4 py-3.5">{{ reservation.guestName }}</td>
                <td class="px-4 py-3.5">{{ reservation.roomNumber }}</td>
                <td class="px-4 py-3.5">{{ formatCurrency(reservation.totalPrice) }}</td>
                <td class="px-4 py-3.5">{{ formatCurrency(reservation.depositAmount) }}</td>
                <td class="px-4 py-3.5 font-semibold">{{ formatCurrency(reservation.remainingAmount) }}</td>
                <td class="px-4 py-3.5">
                  <span :class="statusClass(reservation.paymentStatus)" class="rounded-full px-2.5 py-1 text-[11px] font-semibold">
                    {{ formatPaymentStatus(reservation.paymentStatus) }}
                  </span>
                </td>
                <td class="px-4 py-3.5">{{ loadingLatestDetails && !reservationDetails[reservation.id] ? 'Loading…' : latestPayment(reservation)?.method ? formatPaymentMethod(latestPayment(reservation)?.method) : '—' }}</td>
                <td class="whitespace-nowrap px-4 py-3.5 text-xs text-[#6B7280]">
                  {{ loadingLatestDetails && !reservationDetails[reservation.id] ? 'Loading…' : latestPayment(reservation)?.paidAt ? formatDisplayDateTime(latestPayment(reservation)!.paidAt) : '—' }}
                </td>
                <td class="px-4 py-3.5">
                  <div class="flex items-center gap-2">
                    <RouterLink :to="`/staff/reservations/${reservation.id}`" class="text-xs font-semibold text-[#24634B] hover:underline">
                      History
                    </RouterLink>
                    <RouterLink v-if="canRecordDeposit(reservation)" :to="`/staff/reservations/${reservation.id}`" class="text-xs font-semibold text-[#24634B] hover:underline">
                      Deposit
                    </RouterLink>
                    <RouterLink v-if="canCollectBalance(reservation)" to="/staff/check-in" class="text-xs font-semibold text-[#24634B] hover:underline">
                      Check-in
                    </RouterLink>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <footer class="flex flex-col gap-3 border-t border-[#E7EEE7] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <p class="text-xs text-[#6B7280]">
            Showing {{ startIndex + 1 }}–{{ Math.min(startIndex + pageSize, filteredReservations.length) }} of {{ filteredReservations.length }} reservations
          </p>
          <div class="flex items-center gap-2 self-end sm:self-auto">
            <button type="button" class="rounded-lg border border-[#DCE6DC] px-3 py-2 text-xs font-medium text-[#426451] hover:bg-[#F4F8F1] disabled:opacity-40" :disabled="currentPage <= 1" @click="currentPage -= 1">Previous</button>
            <span class="min-w-20 text-center text-xs text-[#6B7280]">Page {{ currentPage }} of {{ pageCount }}</span>
            <button type="button" class="rounded-lg border border-[#DCE6DC] px-3 py-2 text-xs font-medium text-[#426451] hover:bg-[#F4F8F1] disabled:opacity-40" :disabled="currentPage >= pageCount" @click="currentPage += 1">Next</button>
          </div>
        </footer>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { RouterLink } from 'vue-router';
import {
  CalendarClock,
  CreditCard,
  DollarSign,
  RefreshCw,
  Search,
  Wallet,
} from 'lucide-vue-next';
import { useReservationStore } from '../../stores/reservationStore';
import { reservationService } from '../../services/reservationService';
import type { Reservation } from '../../types/reservation';
import {
  formatCurrency,
  formatDisplayDateTime,
  formatPaymentMethod,
  formatPaymentStatus,
} from '../../utils/reservationFormat';

const store = useReservationStore();
const reservations = ref<Reservation[]>([]);
const reservationDetails = ref<Record<number, Reservation>>({});
const loading = ref(false);
const loadingLatestDetails = ref(false);
const error = ref('');
const latestDetailsError = ref('');
const searchQuery = ref('');
const currentPage = ref(1);
const pageSize = 10;
const startIndex = computed(() => (currentPage.value - 1) * pageSize);
let latestDetailsRequest = 0;

async function loadReservations(): Promise<void> {
  if (loading.value) return;
  loading.value = true;
  error.value = '';
  const loaded: Reservation[] = [];

  try {
    let page = 1;
    let lastPage = 1;
    do {
      await store.fetchReservations({ page, per_page: 100 });
      if (store.listError) throw new Error(store.listError);
      loaded.push(...store.reservations);
      lastPage = store.pagination.lastPage;
      page += 1;
    } while (page <= lastPage);
    reservations.value = loaded;
    reservationDetails.value = {};
  } catch (loadError) {
    reservations.value = [];
    reservationDetails.value = {};
    error.value = loadError instanceof Error
      ? loadError.message
      : 'Reservation payment data could not be loaded.';
  } finally {
    loading.value = false;
  }
}

const filteredReservations = computed(() => {
  const query = searchQuery.value.toLowerCase();
  if (!query) return reservations.value;
  return reservations.value.filter((reservation) =>
    reservation.guestName.toLowerCase().includes(query)
    || reservation.reservationCode.toLowerCase().includes(query)
    || String(reservation.id).includes(query)
  );
});

const pageCount = computed(() => Math.max(1, Math.ceil(filteredReservations.value.length / pageSize)));
const pageReservations = computed(() =>
  filteredReservations.value.slice(startIndex.value, startIndex.value + pageSize)
);

watch(pageReservations, async (rows) => {
  const requestId = ++latestDetailsRequest;
  latestDetailsError.value = '';
  if (!rows.length) {
    reservationDetails.value = {};
    loadingLatestDetails.value = false;
    return;
  }

  loadingLatestDetails.value = true;
  const results = await Promise.allSettled(
    rows.map((reservation) => reservationService.getById(reservation.id))
  );
  if (requestId !== latestDetailsRequest) return;

  const details: Record<number, Reservation> = {};
  results.forEach((result, index) => {
    if (result.status === 'fulfilled') {
      details[rows[index].id] = result.value;
    } else {
      latestDetailsError.value = 'Some reservation payment histories could not be refreshed.';
    }
  });
  reservationDetails.value = details;
  loadingLatestDetails.value = false;
}, { immediate: true });

watch(searchQuery, () => { currentPage.value = 1; });
watch(pageCount, (count) => {
  if (currentPage.value > count) currentPage.value = count;
});

function latestPayment(reservation: Reservation) {
  const payments = reservationDetails.value[reservation.id]?.payments ?? reservation.payments;
  return [...payments]
    .filter((payment) => isSuccessfulPayment(payment.transactionStatus))
    .sort((a, b) => paymentTimestamp(b.paidAt) - paymentTimestamp(a.paidAt))[0];
}

function paymentTimestamp(value: string): number {
  const timestamp = Date.parse(value);
  return Number.isNaN(timestamp) ? 0 : timestamp;
}

function isSuccessfulPayment(status?: string): boolean {
  // A row returned in persisted payment history is recorded. If the API supplies
  // a transaction status, only recognized completed statuses are shown as latest.
  if (!status?.trim()) return true;
  return ['paid', 'success', 'successful', 'completed', 'recorded']
    .includes(status.trim().toLowerCase());
}

function canRecordDeposit(reservation: Reservation): boolean {
  return reservation.status !== 'cancelled' && reservation.depositDue > 0;
}

function canCollectBalance(reservation: Reservation): boolean {
  return reservation.status === 'confirmed' && reservation.remainingAmount > 0;
}

function statusClass(status: string): string {
  if (status === 'paid') return 'bg-[#ECF8F0] text-[#16804A]';
  if (status === 'partially_paid') return 'bg-[#FFF7E8] text-[#A76C14]';
  return 'bg-[#F2F4F2] text-[#65736A]';
}

const allPayments = computed(() => reservations.value.flatMap((reservation) => reservation.payments));
const isToday = (value: string) => {
  const date = new Date(value);
  const today = new Date();
  return !Number.isNaN(date.getTime())
    && date.getFullYear() === today.getFullYear()
    && date.getMonth() === today.getMonth()
    && date.getDate() === today.getDate();
};
const todayPayments = computed(() => allPayments.value.filter((payment) => isToday(payment.paidAt)));
const totalToday = computed(() => todayPayments.value.reduce((total, payment) => total + payment.amount, 0));
const totalDeposits = computed(() => allPayments.value
  .filter((payment) => payment.type.toLowerCase().includes('deposit'))
  .reduce((total, payment) => total + payment.amount, 0));
const pendingPayments = computed(() => reservations.value.filter((reservation) =>
  reservation.status !== 'cancelled' && reservation.paymentStatus !== 'paid'
).length);
const outstandingBalance = computed(() => reservations.value
  .filter((reservation) => reservation.status !== 'cancelled')
  .reduce((total, reservation) => total + reservation.remainingAmount, 0));

const statistics = computed(() => [
  {
    label: "Today's Payments Received",
    value: formatCurrency(totalToday.value),
    detail: `${todayPayments.value.length} recorded transaction(s) today`,
    icon: DollarSign,
  },
  {
    label: 'Pending Payments',
    value: String(pendingPayments.value),
    detail: 'Reservations with an unpaid balance',
    icon: CalendarClock,
  },
  {
    label: 'Total Deposits Received',
    value: formatCurrency(totalDeposits.value),
    detail: 'Recorded deposit transactions',
    icon: Wallet,
  },
  {
    label: 'Outstanding Balances',
    value: formatCurrency(outstandingBalance.value),
    detail: 'Across active reservations',
    icon: CreditCard,
  },
]);

onMounted(() => void loadReservations());
</script>
