<template>
  <div class="overflow-x-auto">
    <table class="w-full min-w-[1020px] border-collapse text-left text-sm">
      <thead>
        <tr class="border-b border-[#E7EEE7] text-[11px] font-semibold uppercase tracking-wide text-[#88948D]">
          <th class="px-4 py-3">Reservation code</th>
          <th class="px-4 py-3">Guest name</th>
          <th class="px-4 py-3">Room</th>
          <th class="px-4 py-3">Check-in</th>
          <th class="px-4 py-3">Check-out</th>
          <th class="px-4 py-3">Total price</th>
          <th class="px-4 py-3">Reservation status</th>
          <th class="px-4 py-3">Payment status</th>
          <th class="px-4 py-3 text-right">Actions</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-[#EEF2EE]">
        <tr
          v-for="reservation in reservations"
          :key="reservation.id"
          class="transition hover:bg-[#F8FAF7]"
        >
          <td class="px-4 py-4 font-mono text-xs font-semibold text-[#174A3A]">
            {{ getDisplayReservationCode(reservation.reservationCode, reservation.id) }}
          </td>
          <td class="px-4 py-4 font-medium text-[#183B30]">
            {{ reservation.guestName }}
          </td>
          <td class="px-4 py-4 text-[#6B7280]">
            {{ reservation.roomNumber }}
            <span class="text-xs text-[#88948D]">· {{ reservation.roomType }}</span>
          </td>
          <td class="px-4 py-4 whitespace-nowrap text-[#6B7280]">
            {{ formatDisplayDate(reservation.checkIn) }}
          </td>
          <td class="px-4 py-4 whitespace-nowrap text-[#6B7280]">
            {{ formatDisplayDate(reservation.checkOut) }}
          </td>
          <td class="px-4 py-4 whitespace-nowrap font-medium tabular-nums text-[#183B30]">
            {{ formatCurrency(reservation.totalPrice) }}
          </td>
          <td class="px-4 py-4">
            <ReservationStatus
              :status="reservation.status"
              :raw-status="reservation.rawStatus"
            />
          </td>
          <td class="px-4 py-4">
            <PaymentStatusBadge
              :status="reservation.paymentStatus"
              :raw-status="reservation.rawPaymentStatus"
            />
          </td>
          <td class="px-4 py-4">
            <div class="flex items-center justify-end gap-1">
              <button
                type="button"
                :aria-label="`View reservation ${reservation.id}`"
                title="View details"
                class="rounded-md p-2 text-[#6B7280] transition hover:bg-[#EFF5F0] hover:text-[#174A3A]"
                @click="$emit('view', reservation)"
              >
                <Eye :size="16" />
              </button>
              <button
                v-if="canModify(reservation)"
                type="button"
                :aria-label="`Edit reservation ${reservation.id}`"
                title="Edit reservation"
                class="rounded-md p-2 text-[#6B7280] transition hover:bg-[#EFF5F0] hover:text-[#174A3A]"
                @click="$emit('edit', reservation)"
              >
                <Pencil :size="16" />
              </button>
              <button
                v-if="canModify(reservation)"
                type="button"
                :aria-label="`Cancel reservation ${reservation.id}`"
                title="Cancel reservation"
                class="rounded-md p-2 text-[#B45353] transition hover:bg-[#FEF2F2] hover:text-[#991B1B]"
                @click="$emit('cancel', reservation)"
              >
                <Ban :size="16" />
              </button>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import { Ban, Eye, Pencil } from 'lucide-vue-next';
import type { Reservation } from '../../types/reservation';
import {
  formatCurrency,
  formatDisplayDate,
  getDisplayReservationCode,
} from '../../utils/reservationFormat';
import ReservationStatus from './ReservationStatus.vue';
import PaymentStatusBadge from './PaymentStatusBadge.vue';

defineProps<{ reservations: Reservation[] }>();
defineEmits<{
  view: [reservation: Reservation];
  edit: [reservation: Reservation];
  cancel: [reservation: Reservation];
}>();

function canModify(reservation: Reservation): boolean {
  return (
    !reservation.rawStatus &&
    (reservation.status === 'pending' || reservation.status === 'confirmed')
  );
}
</script>
