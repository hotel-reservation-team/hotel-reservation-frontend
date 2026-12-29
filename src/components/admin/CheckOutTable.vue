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
    <table class="w-full min-w-[1120px] text-left text-sm">
      <thead class="border-b border-[#E7EEE7] bg-[#FAFCFA] text-xs font-semibold uppercase tracking-wide text-[#6B7280]">
        <tr>
          <th class="px-4 py-3">Reservation Code</th><th class="px-4 py-3">Guest Name</th><th class="px-4 py-3">Room Number</th><th class="px-4 py-3">Room Type</th><th class="px-4 py-3">Check-in Date</th><th class="px-4 py-3">Expected Check-out</th><th class="px-4 py-3">Payment Status</th><th class="px-4 py-3 text-right">Remaining Amount</th><th class="px-4 py-3 text-right">Action</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-[#EEF2EE]">
        <tr v-for="reservation in reservations" :key="reservation.id" class="hover:bg-[#FAFCFA]">
          <td class="px-4 py-3 font-semibold text-[#174A3A]">{{ reservationCode(reservation) }}</td>
          <td class="px-4 py-3 font-medium text-[#183B30]">{{ reservation.guestName }}</td>
          <td class="px-4 py-3">{{ reservation.roomNumber || '—' }}</td>
          <td class="px-4 py-3">{{ reservation.roomType || '—' }}</td>
          <td class="px-4 py-3 whitespace-nowrap">{{ formatDate(reservation.checkIn) }}</td>
          <td class="px-4 py-3 whitespace-nowrap">{{ formatDate(reservation.checkOut) }}</td>
          <td class="px-4 py-3"><span class="inline-flex rounded-full px-2.5 py-1 text-xs font-semibold" :class="isPaid(reservation.paymentStatus) ? 'bg-[#ECF8F0] text-[#16804A]' : 'bg-[#FFF7E8] text-[#A16207]'">{{ reservation.paymentStatus || 'Unknown' }}</span></td>
          <td class="px-4 py-3 text-right tabular-nums">{{ formatMoney(reservation.remainingAmount) }}</td>
          <td class="px-4 py-3 text-right"><button type="button" :disabled="!isEligible(reservation)" :title="isEligible(reservation) ? 'Check out guest' : 'Payment must be paid with no remaining balance'" class="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#174A3A] px-3 py-2 text-xs font-semibold text-white hover:bg-[#0F3D2E] disabled:cursor-not-allowed disabled:bg-[#E5E7EB] disabled:text-[#6B7280]" @click="$emit('checkout', reservation)"><Check :size="14" />Check-out</button></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
