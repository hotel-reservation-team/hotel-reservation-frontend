<script setup lang="ts">
import { CheckCircle2, CircleX } from 'lucide-vue-next';
import type { ManagedUserStatus } from '../../../types/user';

defineProps<{
  status: ManagedUserStatus;
}>();
</script>

<template>
  <span
    class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap"
    :class="
      status === 'active'
        ? 'border border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]'
        : 'border border-[#DCE6DC] bg-[#F4F8F1] text-[#6B7280]'
    "
  >
    <CheckCircle2
      v-if="status === 'active'"
      class="h-3.5 w-3.5 shrink-0 text-[#16A34A]"
      aria-hidden="true"
    />
    <CircleX
      v-else
      class="h-3.5 w-3.5 shrink-0 text-[#6B7280]"
      aria-hidden="true"
    />
    {{ status === 'active' ? 'Active' : 'Inactive' }}
  </span>
</template>
