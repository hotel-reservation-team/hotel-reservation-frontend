<template>
  <div class="mx-auto w-full max-w-[1500px] space-y-5 pb-8 sm:space-y-7">
    <header class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p class="text-[11px] font-bold tracking-[0.18em] text-[#6C8C78]">
          SEREY RIVERSIDE · FRONT DESK
        </p>
        <h1 class="mt-2 text-2xl font-semibold tracking-tight text-[#183B30] sm:text-3xl">
          Front Desk Dashboard
        </h1>
        <p class="mt-2 text-sm text-[#6B7280]">
          Welcome back, {{ displayName }}
          <span v-if="authStore.user?.role"> · {{ authStore.user.role }}</span>
        </p>
      </div>
      <div class="flex flex-wrap items-center gap-3">
        <span class="text-xs text-[#6B7280] sm:text-sm">{{ dateLabel }}</span>
        <RouterLink
          to="/staff/reservations/new"
          class="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#174A3A] px-4 text-sm font-semibold text-white shadow-sm hover:bg-[#103F31] sm:w-auto"
        >
          <Plus :size="16" /> New Reservation
        </RouterLink>
      </div>
    </header>

    <div v-if="dashboardError" class="rounded-xl border border-[#F1C9C9] bg-[#FFF5F5] px-4 py-3 text-sm text-[#8F2929]" role="alert">
      Could not load live staff dashboard data: {{ dashboardError }}
      <button type="button" class="ml-2 font-semibold underline" @click="loadDashboard">Retry</button>
    </div>

    <section
      aria-label="Front desk statistics"
      class="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
    >
      <article
        v-for="card in stats"
        :key="card.label"
        class="rounded-xl border border-[#DCE6DC] bg-white p-4 shadow-sm sm:p-5"
      >
        <div class="flex items-center justify-between gap-3">
          <p class="text-sm font-medium text-[#6B7280]">{{ card.label }}</p>
          <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFF5F0] text-[#24634B]">
            <component :is="icons[card.icon]" :size="19" :stroke-width="1.8" />
          </span>
        </div>
        <p class="mt-4 text-2xl font-semibold tracking-tight text-[#183B30]">
          {{ card.value }}
        </p>
        <p class="mt-1 text-xs text-[#88948D]">{{ card.detail }}</p>
      </article>
    </section>

    <section class="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-2">
      <article class="overflow-hidden rounded-xl border border-[#DCE6DC] bg-white shadow-sm">
        <div class="flex items-center justify-between border-b border-[#E7EEE7] px-4 py-4 sm:px-5">
          <div>
            <h2 class="text-base font-semibold text-[#183B30]">Upcoming Check-ins</h2>
            <p class="mt-1 text-xs text-[#88948D]">Guests expected today</p>
          </div>
          <RouterLink to="/staff/check-in" class="text-xs font-semibold text-[#24634B] hover:underline">
            View all
          </RouterLink>
        </div>
        <div class="divide-y divide-[#EEF2EE]">
          <div
            v-for="item in checkIns"
            :key="item.code"
            class="grid grid-cols-[1fr_auto] gap-x-3 gap-y-2 px-4 py-4 sm:grid-cols-[1.2fr_1fr_auto] sm:items-center sm:px-5"
          >
            <div>
              <p class="text-sm font-semibold text-[#243B31]">{{ item.guest }}</p>
              <p class="mt-1 text-xs text-[#88948D]">{{ item.code }} · Room {{ item.room }}</p>
            </div>
            <p class="text-xs text-[#6B7280]">{{ item.time }}</p>
            <span
              class="justify-self-end rounded-full px-2.5 py-1 text-[11px] font-semibold"
              :class="item.status === 'Confirmed' ? 'bg-[#ECF8F0] text-[#16804A]' : 'bg-[#FFF7E8] text-[#A76C14]'"
            >{{ item.status }}</span>
          </div>
          <p v-if="!loading && !checkIns.length" class="px-4 py-6 text-sm text-[#6B7280] sm:px-5">No confirmed check-ins scheduled for today.</p>
        </div>
      </article>

      <article class="overflow-hidden rounded-xl border border-[#DCE6DC] bg-white shadow-sm">
        <div class="flex items-center justify-between border-b border-[#E7EEE7] px-4 py-4 sm:px-5">
          <div>
            <h2 class="text-base font-semibold text-[#183B30]">Upcoming Check-outs</h2>
            <p class="mt-1 text-xs text-[#88948D]">Departures scheduled today</p>
          </div>
          <RouterLink to="/staff/check-out" class="text-xs font-semibold text-[#24634B] hover:underline">
            View all
          </RouterLink>
        </div>
        <div class="divide-y divide-[#EEF2EE]">
          <div
            v-for="item in checkOuts"
            :key="item.code"
            class="grid grid-cols-[1fr_auto] gap-x-3 gap-y-2 px-4 py-4 sm:grid-cols-[1.2fr_1fr_auto] sm:items-center sm:px-5"
          >
            <div>
              <p class="text-sm font-semibold text-[#243B31]">{{ item.guest }}</p>
              <p class="mt-1 text-xs text-[#88948D]">{{ item.code }} · Room {{ item.room }}</p>
            </div>
            <p class="text-xs text-[#6B7280]">{{ item.time }}</p>
            <span
              class="justify-self-end rounded-full px-2.5 py-1 text-[11px] font-semibold"
              :class="item.payment === 'Paid' ? 'bg-[#ECF8F0] text-[#16804A]' : 'bg-[#FFF7E8] text-[#A76C14]'"
            >{{ item.payment }}</span>
          </div>
          <p v-if="!loading && !checkOuts.length" class="px-4 py-6 text-sm text-[#6B7280] sm:px-5">No checked-in guests are scheduled to check out today.</p>
        </div>
      </article>
    </section>

    <section class="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-[1.4fr_1fr]">
      <article class="rounded-xl border border-[#DCE6DC] bg-white p-4 shadow-sm sm:p-5">
        <h2 class="text-base font-semibold text-[#183B30]">Recent Reservations</h2>
        <p class="mt-1 text-xs text-[#88948D]">Latest reservations from the reservation API</p>
        <div class="mt-4 divide-y divide-[#EEF2EE]">
          <div
            v-for="reservation in recentReservations"
            :key="reservation.id"
            class="flex flex-wrap items-center justify-between gap-3 py-3"
          >
            <div class="min-w-0 flex-1">
              <p class="text-sm font-medium text-[#243B31]">{{ reservation.guestName }}</p>
              <p class="mt-1 text-xs text-[#88948D]">{{ reservation.reservationCode }} · Room {{ reservation.roomNumber }}</p>
            </div>
            <span class="rounded-full bg-[#EFF5F0] px-2.5 py-1 text-[11px] font-semibold capitalize text-[#315B49]">{{ reservation.status.replace('_', ' ') }}</span>
          </div>
          <p v-if="!loading && !recentReservations.length" class="py-5 text-sm text-[#6B7280]">No reservations found.</p>
          <p v-if="loading" class="py-5 text-sm text-[#6B7280]">Loading reservations…</p>
        </div>
      </article>

      <article class="rounded-xl border border-[#DCE6DC] bg-white p-4 shadow-sm sm:p-5">
        <h2 class="text-base font-semibold text-[#183B30]">Front Desk Shortcuts</h2>
        <p class="mt-1 text-xs text-[#88948D]">Quick access to common tasks</p>
        <div class="mt-4 grid gap-2.5">
          <RouterLink
            v-for="shortcut in shortcuts"
            :key="shortcut.label"
            :to="shortcut.to"
            class="flex min-h-12 items-center gap-3 rounded-xl border border-[#E3EBE5] px-3 py-3 text-sm font-medium text-[#315B49] transition hover:border-[#A9C7B3] hover:bg-[#F7F9F6]"
          >
            <component :is="shortcut.icon" :size="18" class="shrink-0" />
            {{ shortcut.label }}
            <ArrowUpRight :size="16" class="ml-auto shrink-0 text-[#8A9890]" />
          </RouterLink>
        </div>
      </article>
    </section>

    
  </div>
</template>
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useAuthStore } from '../../stores/authStore';
import { roomService } from '../../services/roomService';
import { reservationService } from '../../services/reservationService';
import type { Room } from '../../types/room';
import type { Reservation } from '../../types/reservation';
import {
  ArrowUpRight,
  BedDouble,
  CalendarDays,
  Clock3,
  CreditCard,
  DoorOpen,
  LogIn,
  LogOut,
  Plus,
  ReceiptText,
} from 'lucide-vue-next';
const authStore = useAuthStore();
const rooms = ref<Room[]>([]);
const reservations = ref<Reservation[]>([]);
const loading = ref(true);
const dashboardError = ref('');
const displayName = computed(() => authStore.user?.name?.trim() || 'there');
const dateLabel = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(new Date());
const icons: Record<string, unknown> = { calendar: CalendarDays, door: DoorOpen, bed: BedDouble, checkin: LogIn, checkout: LogOut, pending: Clock3, deposit: CreditCard };
const today = localDate(new Date());
const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const todaysCheckIns = computed(() => reservations.value.filter((item) => item.status === 'confirmed' && item.checkIn === today));
const todaysCheckOuts = computed(() => reservations.value.filter((item) => item.status === 'checked_in' && item.checkOut === today));
const availableRoomCount = computed(() => rooms.value.filter((room) => room.roomStatus === 'Available' && room.housekeepingStatus === 'Ready').length);
const occupiedRoomCount = computed(() => rooms.value.filter((room) => room.roomStatus === 'Occupied').length);
const pendingCount = computed(() => reservations.value.filter((item) => item.status === 'pending').length);
const totalDepositReceived = computed(() => reservations.value.reduce(
  (total, item) => total + Math.max(0, item.depositAmount - item.depositDue),
  0,
));
const recentReservations = computed(() => [...reservations.value]
  .sort((first, second) => second.createdAt.localeCompare(first.createdAt))
  .slice(0, 5));
const stats = computed(() => [
  { label: "Today's Reservations", value: String(todaysCheckIns.value.length + todaysCheckOuts.value.length), detail: 'Arrivals and departures today', icon: 'calendar' },
  { label: 'Available Rooms', value: String(availableRoomCount.value), detail: 'Available and ready', icon: 'door' },
  { label: 'Occupied Rooms', value: String(occupiedRoomCount.value), detail: 'Currently checked in', icon: 'bed' },
  { label: "Today's Check-ins", value: String(todaysCheckIns.value.length), detail: 'Confirmed arrivals today', icon: 'checkin' },
  { label: "Today's Check-outs", value: String(todaysCheckOuts.value.length), detail: 'Checked-in guests departing today', icon: 'checkout' },
  { label: 'Pending Reservations', value: String(pendingCount.value), detail: 'Awaiting confirmation', icon: 'pending' },
  { label: 'Total Deposit Received', value: currency.format(totalDepositReceived.value), detail: 'Recorded deposit payments across reservations', icon: 'deposit' },
]);
const checkIns = computed(() => todaysCheckIns.value.map((item) => ({
  guest: item.guestName,
  code: item.reservationCode,
  room: item.roomNumber,
  time: formatShortDate(item.checkIn),
  status: 'Confirmed',
})));
const checkOuts = computed(() => todaysCheckOuts.value.map((item) => ({
  guest: item.guestName,
  code: item.reservationCode,
  room: item.roomNumber,
  time: formatShortDate(item.checkOut),
  payment: item.paymentStatus === 'paid' ? 'Paid' : 'Balance due',
})));

async function loadDashboard(): Promise<void> {
  loading.value = true;
  dashboardError.value = '';
  try {
    const [firstRoomPage, firstReservationPage] = await Promise.all([
      roomService.getPage({ page: 1, per_page: 100 }),
      reservationService.list({ page: 1, per_page: 100 }),
    ]);
    const roomPages = await Promise.all(Array.from(
      { length: Math.max(0, firstRoomPage.last_page - 1) },
      (_, index) => roomService.getPage({ page: index + 2, per_page: 100 }),
    ));
    const reservationPages = await Promise.all(Array.from(
      { length: Math.max(0, firstReservationPage.meta.lastPage - 1) },
      (_, index) => reservationService.list({ page: index + 2, per_page: 100 }),
    ));
    rooms.value = [firstRoomPage, ...roomPages].flatMap((page) => page.data);
    reservations.value = [firstReservationPage, ...reservationPages].flatMap((page) => page.data);
  } catch (error) {
    dashboardError.value = error instanceof Error ? error.message : 'Please try again.';
  } finally {
    loading.value = false;
  }
}

function localDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatShortDate(value: string): string {
  if (!value) return 'Today';
  const date = new Date(`${value}T12:00:00`);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(date);
}

onMounted(() => void loadDashboard());
const shortcuts = [
  { label: 'Find Available Rooms', to: '/staff/availability', icon: DoorOpen },
  { label: 'Manage Reservations', to: '/staff/reservations', icon: CalendarDays },
  { label: 'Record a Payment', to: '/staff/payments', icon: ReceiptText },
];
</script>
