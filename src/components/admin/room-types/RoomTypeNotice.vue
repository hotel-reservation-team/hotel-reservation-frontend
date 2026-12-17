<script setup lang="ts">
import { CircleCheck, CircleX, Info } from 'lucide-vue-next';

withDefaults(
  defineProps<{
    message: string;
    tone?: 'success' | 'error' | 'info';
  }>(),
  { tone: 'info' }
);
</script>

<template>
  <div
    :role="tone === 'error' ? 'alert' : 'status'"
    class="flex flex-wrap items-start justify-between gap-3 rounded-xl border px-4 py-3.5 text-sm leading-5 shadow-sm"
    :class="tone === 'success'
      ? 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]'
      : tone === 'error'
        ? 'border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]'
      : 'border-[#DCE6DC] bg-white text-[#174A3A]'"
  >
    <div class="flex min-w-0 items-start gap-2.5">
      <CircleCheck v-if="tone === 'success'" class="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" aria-hidden="true" />
      <CircleX v-else-if="tone === 'error'" class="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" aria-hidden="true" />
      <Info v-else class="mt-0.5 h-4 w-4 shrink-0 text-[#174A3A]" aria-hidden="true" />
      <span>{{ message }}</span>
    </div>
    <div v-if="$slots.action" class="shrink-0 pl-6 sm:pl-0">
      <slot name="action" />
    </div>
  </div>
</template>
