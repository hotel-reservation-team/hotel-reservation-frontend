<template>
  <div class="overflow-x-auto">
    <table class="w-full min-w-[1050px] border-collapse text-left text-sm">
      <thead>
        <tr class="border-b border-[#E7EEE7] text-[11px] font-semibold uppercase tracking-wide text-[#88948D]">
          <th class="px-4 py-3">Reservation code</th><th class="px-4 py-3">Guest name</th><th class="px-4 py-3">Room</th><th class="px-4 py-3">Check-in</th><th class="px-4 py-3">Check-out</th><th class="px-4 py-3">Total price</th><th class="px-4 py-3">Reservation status</th><th class="px-4 py-3">Payment status</th><th class="px-4 py-3 text-center">Actions</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-[#EEF2EE]">
        <tr v-for="reservation in reservations" :key="reservation.id" class="transition hover:bg-[#F8FAF7]">
          <td class="px-4 py-4 font-mono text-xs font-semibold text-[#174A3A]">{{ reservation.reservationCode || `RES-${String(reservation.id).padStart(4, '0')}` }}</td>
          <td class="px-4 py-4 font-medium text-[#183B30]">{{ reservation.guestName }}</td>
          <td class="px-4 py-4 text-[#6B7280]">{{ reservation.roomNumber }} <span class="text-xs text-[#88948D]">· {{ reservation.roomType }}</span></td>
          <td class="px-4 py-4 whitespace-nowrap text-[#6B7280]">{{ formatDate(reservation.checkIn) }}</td>
          <td class="px-4 py-4 whitespace-nowrap text-[#6B7280]">{{ formatDate(reservation.checkOut) }}</td>
          <td class="px-4 py-4 whitespace-nowrap font-medium text-[#183B30]">{{ formatPrice(reservation.totalPrice) }}</td>
          <td class="px-4 py-4"><ReservationStatus :status="reservation.status" /></td>
          <td class="px-3 py-4 sm:px-4"><span class="inline-flex max-w-full items-center justify-center whitespace-nowrap rounded-full border px-2 py-1 text-[11px] font-medium leading-tight sm:px-2.5 sm:text-xs" :class="reservation.paymentStatus === 'Paid' ? 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]' : reservation.paymentStatus === 'Unpaid' ? 'border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]' : 'border-[#DCE6DC] bg-[#F4F8F1] text-[#426451]'">{{ reservation.paymentStatus || 'Unknown' }}</span></td>
          <td class="px-4 py-4"><div class="flex items-center justify-end gap-1">
            <button type="button" :aria-label="`View reservation ${reservation.id}`" title="View details" class="rounded-md p-2 text-[#6B7280] hover:bg-[#EFF5F0] hover:text-[#174A3A]" @click="$emit('view', reservation)"><Eye :size="16" /></button>
            <button v-if="['Pending', 'Confirmed'].includes(reservation.status)" type="button" :aria-label="`Edit reservation ${reservation.id}`" title="Edit reservation" class="rounded-md p-2 text-[#6B7280] hover:bg-[#EFF5F0] hover:text-[#174A3A]" @click="$emit('edit', reservation)"><Pencil :size="16" /></button>
            <button v-if="['Pending', 'Confirmed'].includes(reservation.status)" type="button" :aria-label="`Cancel reservation ${reservation.id}`" title="Cancel reservation" class="rounded-md p-2 text-[#B45353] hover:bg-[#FEF2F2] hover:text-[#991B1B]" @click="$emit('cancel', reservation)"><Ban :size="16" /></button>
            <button v-if="!reservation.payments?.length" type="button" :aria-label="`Delete reservation ${reservation.id}`" title="Delete reservation" class="rounded-md p-2 text-[#6B7280] hover:bg-[#FEF2F2] hover:text-[#991B1B]" @click="$emit('delete', reservation)"><Trash2 :size="16" /></button>
          </div></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import { Ban, Eye, Pencil, Trash2 } from 'lucide-vue-next';
import type { Reservation } from '../../types/reservation';
import ReservationStatus from './ReservationStatus.vue';

defineProps<{ reservations: Reservation[] }>();
defineEmits<{ view: [reservation: Reservation]; edit: [reservation: Reservation]; cancel: [reservation: Reservation]; delete: [reservation: Reservation] }>();

function formatDate(value: string): string {
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(`${value}T00:00:00`));
}

function formatPrice(value: number): string {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
}
</script>
