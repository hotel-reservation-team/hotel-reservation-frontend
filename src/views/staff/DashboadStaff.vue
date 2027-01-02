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

    <p class="rounded-xl border border-[#DCE6DC] bg-white px-4 py-3 text-xs text-[#6B7280]">
      Dashboard figures and sample activity below are temporary mock data; no staff dashboard API is configured.
    </p>

    <section
      aria-label="Front desk statistics"
      class="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3"
    >
      <article
        v-for="card in staffDashboardMock.stats"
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
            v-for="item in staffDashboardMock.checkIns"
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
            v-for="item in staffDashboardMock.checkOuts"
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
        </div>
      </article>
    </section>

    <section class="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-[1.4fr_1fr]">
      <article class="rounded-xl border border-[#DCE6DC] bg-white p-4 shadow-sm sm:p-5">
        <h2 class="text-base font-semibold text-[#183B30]">Recent Activities</h2>
        <p class="mt-1 text-xs text-[#88948D]">Latest front desk updates</p>
        <div class="mt-4 divide-y divide-[#EEF2EE]">
          <div
            v-for="(activity, index) in staffDashboardMock.activities"
            :key="index"
            class="flex items-start gap-3 py-3"
          >
            <span class="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EFF5F0] text-[#24634B]">
              <component :is="activityIcons[activity.kind]" :size="17" />
            </span>
            <div class="min-w-0 flex-1">
              <p class="text-sm font-medium text-[#243B31]">{{ activity.title }}</p>
              <p class="mt-1 text-xs text-[#88948D]">{{ activity.detail }}</p>
            </div>
            <time class="shrink-0 text-[11px] text-[#88948D]">{{ activity.time }}</time>
          </div>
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
import { computed } from 'vue';
import { useAuthStore } from '../../stores/authStore';
import { staffDashboardMock } from '../../data/staffDashboardMock';
import StaffPaymentOverview from '../../components/staff/StaffPaymentOverview.vue';
import {
  ArrowUpRight,
  BedDouble,
  CalendarCheck2,
  CalendarDays,
  Clock3,
  CreditCard,
  DoorOpen,
  LogIn,
  LogOut,
  Plus,
  ReceiptText,
  Sparkles,
} from 'lucide-vue-next';
const authStore = useAuthStore();
const displayName = computed(() => authStore.user?.name?.trim() || 'there');
const dateLabel = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(new Date());
const icons: Record<string, unknown> = { calendar: CalendarDays, door: DoorOpen, bed: BedDouble, checkin: LogIn, checkout: LogOut, pending: Clock3 };
const activityIcons: Record<string, unknown> = { reservation: CalendarCheck2, checkin: LogIn, payment: CreditCard, room: Sparkles };
const shortcuts = [
  { label: 'Find Available Rooms', to: '/staff/availability', icon: DoorOpen },
  { label: 'Manage Reservations', to: '/staff/reservations', icon: CalendarDays },
  { label: 'Record a Payment', to: '/staff/payments', icon: ReceiptText },
];
</script>
