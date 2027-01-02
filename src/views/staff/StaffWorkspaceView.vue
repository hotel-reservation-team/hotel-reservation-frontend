<template>
  <section class="mx-auto max-w-4xl space-y-5">
    <header>
      <p class="text-[11px] font-bold tracking-[0.18em] text-[#6C8C78]">FRONT DESK</p>
      <h1 class="mt-2 text-2xl font-semibold tracking-tight text-[#183B30] sm:text-3xl">
        {{ title }}
      </h1>
      <p class="mt-2 text-sm text-[#6B7280]">{{ description }}</p>
    </header>

    <div class="rounded-xl border border-[#DCE6DC] bg-white p-5 shadow-sm sm:p-6">
      <div class="flex items-start gap-3">
        <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EFF5F0] text-[#24634B]">
          <component :is="icon" :size="19" />
        </span>
        <div>
          <h2 class="text-sm font-semibold text-[#183B30]">
            Staff workflow data is not connected yet
          </h2>
          <p class="mt-1 text-sm leading-6 text-[#6B7280]">
            This project does not currently define a staff API or staff-specific workflow for
            {{ title.toLowerCase() }}. No reservation or payment API calls are made from this page.
          </p>
          <p class="mt-3 text-xs text-[#88948D]">
            Use the dashboard’s sample data for layout review. Connect this screen after the backend contract is confirmed.
          </p>
        </div>
      </div>
    </div>

    <RouterLink
      to="/staff/staffdashboard"
      class="inline-flex items-center gap-2 rounded-lg border border-[#DCE6DC] bg-white px-4 py-2.5 text-sm font-medium text-[#315B49] hover:bg-[#F7F9F6]"
    >
      <ArrowLeft :size="16" /> Back to dashboard
    </RouterLink>
  </section>
</template>
<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { ArrowLeft, CalendarDays, CreditCard, DoorOpen, LogIn, LogOut } from 'lucide-vue-next';
const route = useRoute();
const options: Record<string, { title: string; description: string; icon: unknown }> = {
  availability: {
    title: 'Room Availability',
    description: 'Find rooms that are ready for an upcoming stay.',
    icon: DoorOpen,
  },
  reservations: {
    title: 'Reservations',
    description: 'Review and manage guest reservations.',
    icon: CalendarDays,
  },
  'reservations/new': {
    title: 'New Reservation',
    description: 'Create a reservation for a guest.',
    icon: CalendarDays,
  },
  'check-in': {
    title: 'Guest Check-in',
    description: 'Review arrivals and complete guest check-ins.',
    icon: LogIn,
  },
  'check-out': {
    title: 'Guest Check-out',
    description: 'Review departures and complete guest check-outs.',
    icon: LogOut,
  },
  payments: {
    title: 'Payments',
    description: 'Review balances and record guest payments.',
    icon: CreditCard,
  },
};
const screen = computed(() => options[String(route.meta.staffScreen)] ?? options.reservations);
const title = computed(() => screen.value.title);
const description = computed(() => screen.value.description);
const icon = computed(() => screen.value.icon);
</script>
