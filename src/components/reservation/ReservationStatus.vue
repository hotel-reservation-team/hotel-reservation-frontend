<template>
  <span
    class="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium"
    :class="statusClasses"
  >
    <span class="h-1.5 w-1.5 rounded-full" :class="dotClasses" />
    {{ label }}
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { ReservationStatus } from '../../types/reservation';
import { formatReservationStatus } from '../../utils/reservationFormat';

const props = defineProps<{
  status: ReservationStatus;
  rawStatus?: string;
}>();

const effectiveStatus = computed(() => props.rawStatus || props.status);
const label = computed(() => formatReservationStatus(effectiveStatus.value));

const statusClasses = computed(() => {
  if (props.rawStatus) {
    return 'border-[#D1D5DB] bg-[#F3F4F6] text-[#4B5563]';
  }
  return {
    'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]': props.status === 'confirmed',
    'border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]': props.status === 'pending',
    'border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]': props.status === 'cancelled',
  };
});

const dotClasses = computed(() => {
  if (props.rawStatus) return 'bg-[#6B7280]';
  return {
    'bg-[#16A34A]': props.status === 'confirmed',
    'bg-[#F59E0B]': props.status === 'pending',
    'bg-[#EF4444]': props.status === 'cancelled',
  };
});
</script>
