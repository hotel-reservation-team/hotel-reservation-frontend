<script setup lang="ts">
import { computed } from 'vue';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-vue-next';

const props = withDefaults(
  defineProps<{
    message: string;
    variant?: 'success' | 'error' | 'info';
  }>(),
  { variant: 'success' }
);

defineEmits<{ dismiss: [] }>();

const containerClasses = computed(() => {
  if (props.variant === 'error') {
    return 'border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]';
  }
  if (props.variant === 'info') {
    return 'border-[#DCE6DC] bg-white text-[#183B30]';
  }
  return 'border-[#CDE7D2] bg-[#F0F7F0] text-[#287A45]';
});

const closeHoverClass = computed(() => {
  if (props.variant === 'error') return 'hover:bg-[#FEE2E2]';
  if (props.variant === 'info') return 'hover:bg-[#F4F8F1]';
  return 'hover:bg-[#E2F0E3]';
});

const icon = computed(() => {
  if (props.variant === 'error') return AlertCircle;
  if (props.variant === 'info') return Info;
  return CheckCircle2;
});
</script>

<template>
  <Transition name="reservation-toast">
    <div
      v-if="message"
      class="fixed left-1/2 top-5 z-50 flex w-[calc(100%-32px)] max-w-md -translate-x-1/2 items-start gap-3 rounded-xl border p-4 shadow-lg"
      :class="containerClasses"
      :role="variant === 'error' ? 'alert' : 'status'"
      aria-live="polite"
    >
      <component :is="icon" :size="20" class="mt-0.5 shrink-0" />
      <p class="flex-1 text-sm font-semibold">{{ message }}</p>
      <button
        type="button"
        aria-label="Dismiss notification"
        class="rounded p-1 transition"
        :class="closeHoverClass"
        @click="$emit('dismiss')"
      >
        <X :size="17" />
      </button>
    </div>
  </Transition>
</template>

<style scoped>
.reservation-toast-enter-active,
.reservation-toast-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}
.reservation-toast-enter-from,
.reservation-toast-leave-to {
  opacity: 0;
  transform: translate(-50%, -0.5rem);
}
</style>
