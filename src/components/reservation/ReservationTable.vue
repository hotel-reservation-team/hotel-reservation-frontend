<template>
  <div class="overflow-x-auto">
    <table class="w-full min-w-[1050px] border-collapse text-left text-sm">
      <thead>
        <tr class="border-b border-[#E7EEE7] text-[11px] font-semibold uppercase tracking-wide text-[#88948D]">
          <th class="px-4 py-3">Reservation ID</th><th class="px-4 py-3">Guest name</th><th class="px-4 py-3">Phone number</th><th class="px-4 py-3">Room</th><th class="px-4 py-3">Check-in</th><th class="px-4 py-3">Check-out</th><th class="px-4 py-3">Total price</th><th class="px-4 py-3">Status</th><th class="px-4 py-3 text-center">Actions</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-[#EEF2EE]">
        <tr v-for="reservation in reservations" :key="reservation.id" class="transition hover:bg-[#F8FAF7]">
          <td class="px-4 py-4 font-mono text-xs font-semibold text-[#174A3A]">#RES-{{ String(reservation.id).padStart(4, '0') }}</td>
          <td class="px-4 py-4 font-medium text-[#183B30]">{{ reservation.guestName }}</td>
          <td class="px-4 py-4 whitespace-nowrap text-[#6B7280]">{{ reservation.phone }}</td>
          <td class="px-4 py-4 text-[#6B7280]">{{ reservation.roomNumber }} <span class="text-xs text-[#88948D]">· {{ reservation.roomType }}</span></td>
          <td class="px-4 py-4 whitespace-nowrap text-[#6B7280]">{{ formatDate(reservation.checkIn) }}</td>
          <td class="px-4 py-4 whitespace-nowrap text-[#6B7280]">{{ formatDate(reservation.checkOut) }}</td>
          <td class="px-4 py-4 whitespace-nowrap font-medium text-[#183B30]">{{ formatPrice(reservation.totalPrice) }}</td>
          <td class="px-4 py-4"><ReservationStatus :status="reservation.status" /></td>
          <td class="px-4 py-4"><div class="flex items-center justify-end gap-1">
            <button type="button" :aria-label="`View reservation ${reservation.id}`" title="View details" class="rounded-md p-2 text-[#6B7280] hover:bg-[#EFF5F0] hover:text-[#174A3A]" @click="$emit('view', reservation)"><Eye :size="16" /></button>
            <button type="button" :aria-label="`Edit reservation ${reservation.id}`" title="Edit reservation" class="rounded-md p-2 text-[#6B7280] hover:bg-[#EFF5F0] hover:text-[#174A3A]" @click="$emit('edit', reservation)"><Pencil :size="16" /></button>
            <button type="button" :aria-label="`Cancel reservation ${reservation.id}`" title="Cancel reservation" :disabled="reservation.status === 'Cancelled'" class="rounded-md p-2 text-[#B45353] hover:bg-[#FEF2F2] hover:text-[#991B1B] disabled:cursor-not-allowed disabled:opacity-35" @click="$emit('cancel', reservation)"><Ban :size="16" /></button>
          </div></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import { Ban, Eye, Pencil } from 'lucide-vue-next';
import type { Reservation } from '../../types/reservation';
import ReservationStatus from './ReservationStatus.vue';

defineProps<{ reservations: Reservation[] }>();
defineEmits<{ view: [reservation: Reservation]; edit: [reservation: Reservation]; cancel: [reservation: Reservation] }>();

function formatDate(value: string): string {
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(`${value}T00:00:00`));
}

function formatPrice(value: number): string {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
}
</script>
