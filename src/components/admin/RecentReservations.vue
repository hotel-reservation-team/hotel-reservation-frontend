<template>
  <section class="overflow-hidden rounded-2xl border border-[#E3EBE5] bg-white shadow-[0_4px_16px_rgba(24,59,48,0.035)]">
    <div class="flex items-center justify-between gap-3 px-5 py-5 sm:px-6"><div><h2 class="text-base font-semibold text-[#183B30]">Recent bookings</h2><p class="mt-1 text-xs text-[#89958E]">The latest guest bookings</p></div><RouterLink to="/admin/reservation" class="shrink-0 text-xs font-semibold text-[#24634B] hover:text-[#103F31]">View all <span aria-hidden="true">&rarr;</span></RouterLink></div>
    <div class="overflow-x-auto">
      <table class="w-full min-w-[760px] border-collapse text-left sm:min-w-[850px]">
        <thead><tr class="border-y border-[#EAF0EB] bg-[#F8FAF8] text-[11px] font-semibold uppercase tracking-[0.08em] text-[#829087]"><th class="px-5 py-3.5">Booking ID</th><th class="px-5 py-3.5">Room Number</th><th class="px-5 py-3.5">Room Type</th><th class="px-5 py-3.5">Check-in</th><th class="px-5 py-3.5">Check-out</th><th class="px-5 py-3.5">Status</th></tr></thead>
        <tbody v-if="loading"><tr v-for="index in 4" :key="index" class="border-b border-[#EEF2EF]"><td v-for="column in 6" :key="column" class="px-5 py-4"><div class="h-4 animate-pulse rounded bg-[#EFF3EF]" /></td></tr></tbody>
        <tbody v-else-if="bookings?.length"><tr v-for="booking in bookings" :key="booking.id" class="border-b border-[#EEF2EF] last:border-0"><td class="px-5 py-4 text-xs font-medium text-[#68786E]">{{ booking.id }}</td><td class="px-5 py-4 text-sm font-medium text-[#29483A]">{{ booking.room.room_number }}</td><td class="px-5 py-4 text-sm text-[#68786E]">{{ booking.room.room_type }}</td><td class="px-5 py-4 text-sm text-[#68786E]">{{ formatDate(booking.check_in_date) }}</td><td class="px-5 py-4 text-sm text-[#68786E]">{{ formatDate(booking.check_out_date) }}</td><td class="px-5 py-4"><span class="whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold" :class="statusClass(booking.status)">{{ statusLabel(booking.status) }}</span></td></tr></tbody>
      </table>
    </div>
    <div v-if="!loading && !bookings?.length" class="flex min-h-[190px] flex-col items-center justify-center px-5 text-center"><ClipboardList :size="24" class="text-[#85A18E]" /><p class="mt-3 text-sm font-medium text-[#486254]">No recent bookings</p><p class="mt-1 max-w-sm text-xs leading-5 text-[#89958E]">New bookings will appear here once reservation data is available.</p></div>
    <p v-else-if="loading" class="sr-only" role="status">Loading recent bookings</p>
  </section>
</template>

<script setup lang="ts">
import { ClipboardList } from 'lucide-vue-next';
import type { RecentBooking } from '../../types/dashboard';

defineProps<{ bookings: RecentBooking[] | null; loading: boolean }>();
function formatDate(value: string | null) {
  if (!value) return '—';
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? '—' : new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(date);
}
function statusKey(status: string) { return status.toLowerCase().replace(/[ -]/g, '_'); }
function statusLabel(status: string) { return status.replace(/_/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase()); }
function statusClass(status: string) {
  const classes: Record<string, string> = {
    pending: 'bg-[#FFF5D9] text-[#936B13]', confirmed: 'bg-[#E8F5EC] text-[#267247]',
    checked_in: 'bg-[#E8F5EC] text-[#267247]', checked_out: 'bg-[#EEF1EF] text-[#68736C]',
    cancelled: 'bg-[#FCEBEC] text-[#B3444B]',
  };
  return classes[statusKey(status)] ?? 'bg-[#EEF1EF] text-[#68736C]';
}
</script>
