<template>
  <span
    class="inline-flex items-center justify-center whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium"
    :class="badgeClasses"
  >
    {{ label }}
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { PaymentStatus } from '../../types/payment';
import { formatPaymentStatus } from '../../utils/reservationFormat';

const props = defineProps<{
  status: PaymentStatus;
  rawStatus?: string;
}>();

const effectiveStatus = computed(() => props.rawStatus || props.status);
const label = computed(() => formatPaymentStatus(effectiveStatus.value));

const badgeClasses = computed(() => {
  if (props.rawStatus) {
    return 'border-[#D1D5DB] bg-[#F3F4F6] text-[#4B5563]';
  }
  return {
    'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]': props.status === 'paid',
    'border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]': props.status === 'unpaid',
    'border-[#DCE6DC] bg-[#F4F8F1] text-[#24634B]': props.status === 'partially_paid',
  };
});
</script>
