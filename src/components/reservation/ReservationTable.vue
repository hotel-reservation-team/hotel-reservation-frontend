<template>
  <div>
    <div class="space-y-3 p-3 sm:hidden">
      <article
        v-for="reservation in reservations"
        :key="reservation.id"
        class="min-w-0 rounded-xl border border-[#E3EBE5] bg-white p-4 shadow-sm"
      >
        <div class="flex min-w-0 items-start justify-between gap-3 border-b border-[#EEF2EE] pb-3">
          <div class="min-w-0">
            <p class="text-[11px] font-semibold uppercase tracking-wide text-[#88948D]">Reservation Code</p>
            <p class="mt-1 break-all font-mono text-sm font-semibold text-[#174A3A]">
              {{ getDisplayReservationCode(reservation.reservationCode, reservation.id) }}
            </p>
          </div>
          <div class="flex shrink-0 items-center gap-1">
            <button type="button" :aria-label="`View reservation ${reservation.id}`" title="View details" class="min-h-10 min-w-10 rounded-md p-2 text-[#6B7280] hover:bg-[#EFF5F0] hover:text-[#174A3A]" @click="$emit('view', reservation)">
              <Eye :size="18" />
            </button>
            <button v-if="canModify(reservation)" type="button" :aria-label="`Edit reservation ${reservation.id}`" title="Edit reservation" class="min-h-10 min-w-10 rounded-md p-2 text-[#6B7280] hover:bg-[#EFF5F0] hover:text-[#174A3A]" @click="$emit('edit', reservation)">
              <Pencil :size="18" />
            </button>
            <button v-if="canModify(reservation)" type="button" :aria-label="`Cancel reservation ${reservation.id}`" title="Cancel reservation" class="min-h-10 min-w-10 rounded-md p-2 text-[#B45353] hover:bg-[#FEF2F2] hover:text-[#991B1B]" @click="$emit('cancel', reservation)">
              <Ban :size="18" />
            </button>
          </div>
        </div>
        <dl class="mt-3 grid grid-cols-2 gap-x-3 gap-y-3 text-sm">
          <div class="col-span-2 min-w-0"><dt class="text-xs text-[#88948D]">Guest Name</dt><dd class="mt-0.5 break-words font-medium text-[#183B30]">{{ reservation.guestName }}</dd></div>
          <div><dt class="text-xs text-[#88948D]">Room Number</dt><dd class="mt-0.5 font-medium">{{ reservation.roomNumber }}</dd></div>
          <div class="min-w-0"><dt class="text-xs text-[#88948D]">Room Type</dt><dd class="mt-0.5 break-words">{{ reservation.roomType }}</dd></div>
          <div><dt class="text-xs text-[#88948D]">Check-in</dt><dd class="mt-0.5">{{ formatDisplayDate(reservation.checkIn) }}</dd></div>
          <div><dt class="text-xs text-[#88948D]">Check-out</dt><dd class="mt-0.5">{{ formatDisplayDate(reservation.checkOut) }}</dd></div>
          <div class="min-w-0"><dt class="text-xs text-[#88948D]">Reservation Status</dt><dd class="mt-1"><ReservationStatus :status="reservation.status" :raw-status="reservation.rawStatus" /></dd></div>
          <div class="min-w-0"><dt class="text-xs text-[#88948D]">Payment Status</dt><dd class="mt-1"><PaymentStatusBadge :status="reservation.paymentStatus" :raw-status="reservation.rawPaymentStatus" /></dd></div>
          <div class="col-span-2"><dt class="text-xs text-[#88948D]">Total Price</dt><dd class="mt-0.5 break-words font-semibold tabular-nums text-[#183B30]">{{ formatCurrency(reservation.totalPrice) }}</dd></div>
        </dl>
        <button
          v-if="showPaymentAction"
          type="button"
          class="mt-4 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#EFF5F0] px-3 text-xs font-semibold text-[#24634B] hover:bg-[#E6F0E8]"
          @click="$emit('payment', reservation)"
        >
          <CreditCard :size="16" /> Payment options
        </button>
      </article>
    </div>
    <div class="hidden overflow-x-auto sm:block">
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
              <button
                v-if="showPaymentAction"
                type="button"
                :aria-label="`Open payment options for reservation ${reservation.id}`"
                title="Payment options"
                class="rounded-md p-2 text-[#24634B] transition hover:bg-[#EFF5F0]"
                @click="$emit('payment', reservation)"
              >
                <CreditCard :size="16" />
              </button>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Ban, CreditCard, Eye, Pencil } from 'lucide-vue-next';
import type { Reservation } from '../../types/reservation';
import {
  formatCurrency,
  formatDisplayDate,
  getDisplayReservationCode,
} from '../../utils/reservationFormat';
import ReservationStatus from './ReservationStatus.vue';
import PaymentStatusBadge from './PaymentStatusBadge.vue';

defineProps<{ reservations: Reservation[]; showPaymentAction?: boolean }>();
defineEmits<{
  view: [reservation: Reservation];
  edit: [reservation: Reservation];
  cancel: [reservation: Reservation];
  payment: [reservation: Reservation];
}>();

function canModify(reservation: Reservation): boolean {
  return (
    !reservation.rawStatus &&
    (reservation.status === 'pending' || reservation.status === 'confirmed')
  );
}
</script>
