<script setup lang="ts">
import { CheckCircle2, CircleX } from 'lucide-vue-next';
import type { RoomTypeStatus } from '../../../types/roomType';

defineProps<{ status: RoomTypeStatus }>();
</script>

<template>
  <span
    class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold"
    :class="status === 'Active'
      ? 'border border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]'
      : 'border border-[#DCE6DC] bg-[#F4F8F1] text-[#6B7280]'"
  >
    <CheckCircle2 v-if="status === 'Active'" class="h-3.5 w-3.5 text-[#16A34A]" aria-hidden="true" />
    <CircleX v-else class="h-3.5 w-3.5 text-[#6B7280]" aria-hidden="true" />
    {{ status === 'Active' ? 'Active' : 'Inactive' }}
  </span>
</template>
