<script setup lang="ts">
import type { Reservation } from '../../types/reservation';
import { formatCurrency } from '../../utils/reservationFormat';

defineProps<{
  nights: number;
  nightlyRate?: number;
  reservation?: Reservation;
}>();
</script>

<template>
  <aside
    class="rounded-xl border border-[#DCE6DC] bg-[#F4F8F1] p-5 sm:p-6"
    aria-label="Stay and pricing summary"
  >
    <p class="text-[11px] font-semibold uppercase tracking-wider text-[#56806A]">
      {{ reservation ? 'Current Backend Pricing' : 'Stay Summary' }}
    </p>
    <dl class="mt-4 space-y-3 text-sm">
      <div class="flex items-center justify-between gap-4">
        <dt class="text-[#6B7280]">Number of nights</dt>
        <dd class="text-right font-medium text-[#183B30]">{{ nights }}</dd>
      </div>
      <div v-if="nightlyRate !== undefined && nightlyRate > 0" class="flex items-center justify-between gap-4">
        <dt class="text-[#6B7280]">Room base rate</dt>
        <dd class="text-right font-medium tabular-nums text-[#183B30]">
          {{ formatCurrency(nightlyRate) }} / night
        </dd>
      </div>

      <template v-if="reservation">
        <div class="flex items-center justify-between gap-4 border-t border-[#DCE6DC] pt-3">
          <dt class="font-semibold text-[#183B30]">Total price</dt>
          <dd class="text-right font-bold tabular-nums text-[#174A3A]">
            {{ formatCurrency(reservation.totalPrice) }}
          </dd>
        </div>
        <div class="flex items-center justify-between gap-4">
          <dt class="text-[#6B7280]">Deposit amount</dt>
          <dd class="text-right font-medium tabular-nums text-[#183B30]">
            {{ formatCurrency(reservation.depositAmount) }}
          </dd>
        </div>
        <div class="flex items-center justify-between gap-4">
          <dt class="text-[#6B7280]">Deposit due</dt>
          <dd class="text-right font-medium tabular-nums text-[#183B30]">
            {{ formatCurrency(reservation.depositDue) }}
          </dd>
        </div>
        <div class="flex items-center justify-between gap-4">
          <dt class="text-[#6B7280]">Remaining amount</dt>
          <dd class="text-right font-medium tabular-nums text-[#183B30]">
            {{ formatCurrency(reservation.remainingAmount) }}
          </dd>
        </div>
      </template>

      <div
        v-else
        class="border-t border-[#DCE6DC] pt-3 text-xs leading-5 text-[#56806A]"
      >
        Total price, deposit (30%), and remaining balance are calculated by the server when the reservation is created.
      </div>

      <p
        v-if="reservation"
        class="border-t border-[#DCE6DC] pt-3 text-xs leading-5 text-[#56806A]"
      >
        Prices are recalculated automatically by the server if dates or room change.
      </p>
    </dl>
  </aside>
</template>
