<script setup lang="ts">
import { Check } from 'lucide-vue-next';
import type { Reservation } from '../../types/reservation';

defineProps<{
  reservations: Reservation[];
  isEligible: (reservation: Reservation) => boolean;
  mode: 'waiting' | 'history';
}>();

defineEmits<{ checkout: [reservation: Reservation]; view: [reservation: Reservation] }>();

function formatDate(value: string): string {
  if (!value) return '—';
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat(undefined, { year: 'numeric', month: 'short', day: 'numeric' }).format(date);
}

function reservationCode(reservation: Reservation): string {
  return reservation.reservationCode || `RES-${String(reservation.id).padStart(4, '0')}`;
}
</script>

<template>
  <div class="max-w-full overflow-x-auto overscroll-x-contain">
    <table class="w-full min-w-[900px] table-fixed text-center text-sm">
      <colgroup v-if="mode === 'waiting'"><col class="w-[20%]" /><col class="w-[22%]" /><col class="w-[12%]" /><col class="w-[16%]" /><col class="w-[16%]" /><col class="w-[14%]" /></colgroup>
      <colgroup v-else><col class="w-[17%]" /><col class="w-[20%]" /><col class="w-[10%]" /><col class="w-[14%]" /><col class="w-[14%]" /><col class="w-[11%]" /><col class="w-[14%]" /></colgroup>
      <thead class="border-b border-[#DCE6DC] bg-[#F7FAF7] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52645A]">
        <tr v-if="mode === 'waiting'"><th scope="col" class="px-3 py-3.5 sm:px-4">Reservation Code</th><th scope="col" class="px-3 py-3.5 sm:px-4">Guest</th><th scope="col" class="px-3 py-3.5 sm:px-4">Room</th><th scope="col" class="px-3 py-3.5 sm:px-4">Check-in Date</th><th scope="col" class="px-3 py-3.5 sm:px-4">Check-out Date</th><th scope="col" class="px-3 py-3.5 sm:px-4">Action</th></tr>
        <tr v-else><th scope="col" class="px-3 py-3.5 sm:px-4">Reservation Code</th><th scope="col" class="px-3 py-3.5 sm:px-4">Guest</th><th scope="col" class="px-3 py-3.5 sm:px-4">Room</th><th scope="col" class="px-3 py-3.5 sm:px-4">Check-in Date</th><th scope="col" class="px-3 py-3.5 sm:px-4">Check-out Date</th><th scope="col" class="px-3 py-3.5 sm:px-4">Status</th><th scope="col" class="px-3 py-3.5 sm:px-4">Action</th></tr>
      </thead>
      <tbody class="divide-y divide-[#EEF2EE]">
        <tr v-for="reservation in reservations" :key="reservation.id" class="transition-colors duration-150 hover:bg-[#F7FAF7]">
          <td class="break-words px-3 py-3.5 font-semibold text-[#174A3A] [overflow-wrap:anywhere] sm:px-4">{{ reservationCode(reservation) }}</td>
          <td class="break-words px-3 py-3.5 font-medium text-[#183B30] [overflow-wrap:anywhere] sm:px-4">{{ reservation.guestName }}</td>
          <td class="break-words px-3 py-3.5 font-medium text-[#183B30] sm:px-4">{{ reservation.roomNumber || '—' }}</td>
          <td class="whitespace-nowrap px-3 py-3.5 text-[#52645A] sm:px-4">{{ formatDate(reservation.checkIn) }}</td>
          <td class="whitespace-nowrap px-3 py-3.5 text-[#52645A] sm:px-4">{{ formatDate(reservation.checkOut) }}</td>
          <td v-if="mode === 'history'" class="px-3 py-3.5 sm:px-4"><span class="inline-flex whitespace-nowrap rounded-full bg-[#ECF8F0] px-2.5 py-1 text-xs font-semibold text-[#16804A]">Checked out</span></td>
          <td class="px-3 py-3.5 sm:px-4"><div class="flex items-center justify-center"><button v-if="mode === 'waiting'" type="button" :disabled="!isEligible(reservation)" :title="isEligible(reservation) ? 'Check out guest' : 'Payment must be paid with no remaining balance'" class="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[#174A3A] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0F3D2E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174A3A] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-[#E5E7EB] disabled:text-[#6B7280]" @click="$emit('checkout', reservation)"><Check :size="14" />Check-out</button><button v-else type="button" class="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-[#DCE6DC] px-3 py-2 text-xs font-semibold text-[#174A3A] hover:bg-[#F4F8F1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174A3A] focus-visible:ring-offset-2" @click="$emit('view', reservation)">View Details</button></div></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
