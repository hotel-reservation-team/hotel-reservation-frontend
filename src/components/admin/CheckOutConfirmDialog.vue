<script setup lang="ts">
import { LoaderCircle, LogOut, X } from 'lucide-vue-next';
import type { Reservation } from '../../types/reservation';

defineProps<{
  open: boolean;
  reservation: Reservation | null;
  busy?: boolean;
}>();

const emit = defineEmits<{ cancel: []; confirm: [] }>();

function reservationCode(reservation: Reservation): string {
  return reservation.reservationCode || `RES-${String(reservation.id).padStart(4, '0')}`;
}
</script>

<template>
  <Teleport to="body">
    <div v-if="open && reservation" class="fixed inset-0 z-50 flex items-center justify-center bg-[#0F3D2E]/50 p-3 backdrop-blur-[1px] sm:p-4" role="dialog" aria-modal="true" aria-labelledby="checkout-confirm-title" @click.self="!busy && emit('cancel')">
      <div class="max-h-[calc(100dvh-1.5rem)] w-full max-w-md overflow-y-auto rounded-2xl border border-[#DCE6DC] bg-white p-4 shadow-xl sm:max-h-[calc(100dvh-2rem)] sm:p-6">
        <div class="flex items-start justify-between gap-3">
          <div class="flex items-start gap-3">
            <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EFF5F0] text-[#174A3A]"><LogOut :size="19" /></span>
            <div>
              <h2 id="checkout-confirm-title" class="text-lg font-semibold text-[#183B30]">Confirm guest check-out</h2>
              <p class="mt-2 text-sm leading-5 text-[#6B7280]">Check out <strong class="font-semibold text-[#183B30]">{{ reservation.guestName }}</strong> from reservation <strong class="font-semibold text-[#183B30]">{{ reservationCode(reservation) }}</strong>, room <strong class="font-semibold text-[#183B30]">{{ reservation.roomNumber }}</strong>?</p>
              <p class="mt-3 rounded-lg bg-[#F4F8F1] p-3 text-sm leading-5 text-[#426451]">The room will become available and its housekeeping status will change to dirty.</p>
            </div>
          </div>
          <button type="button" :disabled="busy" aria-label="Close confirmation" class="rounded p-1 text-[#6B7280] hover:bg-[#F4F8F1] disabled:opacity-50" @click="emit('cancel')"><X :size="18" /></button>
        </div>
        <div class="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-end">
          <button type="button" :disabled="busy" class="w-full rounded-lg border border-[#DCE6DC] px-4 py-2 text-sm font-medium sm:w-auto text-[#183B30] hover:bg-[#F4F8F1] disabled:opacity-50" @click="emit('cancel')">Cancel</button>
          <button type="button" :disabled="busy" class="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#174A3A] px-4 py-2 text-sm font-semibold sm:w-auto text-white hover:bg-[#0F3D2E] disabled:cursor-not-allowed disabled:opacity-60" @click="emit('confirm')"><LoaderCircle v-if="busy" :size="16" class="animate-spin" /><LogOut v-else :size="16" />{{ busy ? 'Checking out…' : 'Confirm Check-out' }}</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>
