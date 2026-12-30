<script setup lang="ts">
import { Check, CircleDollarSign } from 'lucide-vue-next';
import type { Reservation } from '../../types/reservation';

defineProps<{
  reservations: Reservation[];
  isEligible: (reservation: Reservation) => boolean;
}>();

defineEmits<{ checkout: [reservation: Reservation] }>();

function formatDate(value: string): string {
  if (!value) return '—';
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat(undefined, { year: 'numeric', month: 'short', day: 'numeric' }).format(date);
}

function formatMoney(value?: number): string {
  if (value === undefined || value === null) return '—';
  return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(value);
}

function reservationCode(reservation: Reservation): string {
  return reservation.reservationCode || `RES-${String(reservation.id).padStart(4, '0')}`;
}

function isPaid(status?: string): boolean {
  return status?.trim().toLowerCase() === 'paid';
}
</script>

<template>
  <div class="max-w-full overflow-x-auto overscroll-x-contain">
    <table class="w-full min-w-[1240px] text-left text-sm">
      <thead class="border-b border-[#DCE6DC] bg-[#F7FAF7] text-[11px] font-semibold uppercase tracking-[0.08em] text-[#52645A]">
        <tr>
          <th class="whitespace-nowrap px-4 py-3.5">Reservation ID</th><th class="px-4 py-3.5">Guest Name</th><th class="whitespace-nowrap px-4 py-3.5">Room</th><th class="px-4 py-3.5">Room Type</th><th class="whitespace-nowrap px-4 py-3.5">Check-in Date</th><th class="whitespace-nowrap px-4 py-3.5">Expected Check-out</th><th class="px-4 py-3.5">Payment</th><th class="whitespace-nowrap px-4 py-3.5">Check-out status</th><th class="whitespace-nowrap px-4 py-3.5 text-right">Balance Due</th><th class="w-36 px-4 py-3.5 text-center">Action</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-[#EEF2EE]">
        <tr v-for="reservation in reservations" :key="reservation.id" class="transition-colors duration-150 hover:bg-[#F7FAF7]">
          <td class="whitespace-nowrap px-4 py-4 font-semibold text-[#174A3A]">{{ reservationCode(reservation) }}</td>
          <td class="max-w-52 px-4 py-4"><span class="block truncate font-medium text-[#183B30]" :title="reservation.guestName">{{ reservation.guestName }}</span></td>
          <td class="whitespace-nowrap px-4 py-4 font-medium text-[#183B30]">{{ reservation.roomNumber || '—' }}</td>
          <td class="max-w-40 px-4 py-4"><span class="block truncate text-[#52645A]" :title="reservation.roomType || ''">{{ reservation.roomType || '—' }}</span></td>
          <td class="whitespace-nowrap px-4 py-4 text-[#52645A]">{{ formatDate(reservation.checkIn) }}</td>
          <td class="whitespace-nowrap px-4 py-4 text-[#52645A]">{{ formatDate(reservation.checkOut) }}</td>
          <td class="px-4 py-4"><span class="inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold" :class="isPaid(reservation.paymentStatus) ? 'bg-[#ECF8F0] text-[#16804A]' : 'bg-[#FFF7E8] text-[#A16207]'">{{ reservation.paymentStatus || 'Unknown' }}</span></td>
          <td class="px-4 py-4"><span class="inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold" :class="isEligible(reservation) ? 'bg-[#ECF8F0] text-[#16804A]' : 'bg-[#F3F4F6] text-[#6B7280]'">{{ isEligible(reservation) ? 'Ready' : 'Not ready' }}</span></td>
          <td class="whitespace-nowrap px-4 py-4 text-right font-medium tabular-nums text-[#183B30]">{{ formatMoney(reservation.remainingAmount) }}</td>
          <td class="w-36 px-4 py-4 text-center align-middle"><div class="flex items-center justify-center"><button type="button" :disabled="!isEligible(reservation)" :title="isEligible(reservation) ? 'Check out guest' : 'Payment must be paid with no remaining balance'" class="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[#174A3A] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0F3D2E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174A3A] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-[#E5E7EB] disabled:text-[#6B7280]" @click="$emit('checkout', reservation)"><Check :size="14" />Check-out</button></div></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
