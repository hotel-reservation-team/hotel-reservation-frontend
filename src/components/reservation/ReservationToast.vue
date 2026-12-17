<script setup lang="ts">
import { CheckCircle2, X } from 'lucide-vue-next';
defineProps<{ message: string }>();
defineEmits<{ dismiss: [] }>();
</script>

<template>
  <Transition name="reservation-toast">
    <div v-if="message" class="fixed left-1/2 top-5 z-50 flex w-[calc(100%-32px)] max-w-md -translate-x-1/2 items-start gap-3 rounded-xl border border-[#CDE7D2] bg-[#F0F7F0] p-4 text-[#287A45] shadow-lg" role="status" aria-live="polite">
      <CheckCircle2 :size="20" class="mt-0.5 shrink-0" />
      <p class="flex-1 text-sm font-semibold">{{ message }}</p>
      <button type="button" aria-label="Dismiss notification" class="rounded p-1 hover:bg-[#E2F0E3]" @click="$emit('dismiss')"><X :size="17" /></button>
    </div>
  </Transition>
</template>

<style scoped>
.reservation-toast-enter-active, .reservation-toast-leave-active { transition: opacity 0.18s ease, transform 0.18s ease; }
.reservation-toast-enter-from, .reservation-toast-leave-to { opacity: 0; transform: translate(-50%, -0.5rem); }
</style>
