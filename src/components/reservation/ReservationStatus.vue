<template>
  <span class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium" :class="statusClasses">
    <span class="h-1.5 w-1.5 rounded-full" :class="dotClasses" />
    {{ status }}
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { Reservation } from '../../types/reservation';

const props = defineProps<{ status: Reservation['status'] }>();
const statusClasses = computed(() => ({
  'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]': props.status === 'Confirmed',
  'border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]': props.status === 'Pending',
  'border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]': props.status === 'Cancelled',
}));
const dotClasses = computed(() => ({
  'bg-[#16A34A]': props.status === 'Confirmed',
  'bg-[#F59E0B]': props.status === 'Pending',
  'bg-[#EF4444]': props.status === 'Cancelled',
}));
</script>

