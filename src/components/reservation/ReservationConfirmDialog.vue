<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue';
import { AlertTriangle, X } from 'lucide-vue-next';

defineProps<{
  open: boolean;
  busy?: boolean;
  title?: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
}>();

const emit = defineEmits<{
  cancel: [];
  confirm: [];
}>();

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') emit('cancel');
}

onMounted(() => window.addEventListener('keydown', onKeydown));
onUnmounted(() => window.removeEventListener('keydown', onKeydown));
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-50 flex items-center justify-center bg-[#0F3D2E]/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reservation-confirm-title"
      @click.self="!busy && emit('cancel')"
    >
      <div class="w-full max-w-md rounded-2xl border border-[#DCE6DC] bg-white p-6 shadow-xl">
        <div class="flex items-start justify-between gap-3">
          <div class="flex items-start gap-3">
            <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]">
              <AlertTriangle :size="20" />
            </span>
            <div>
              <h2 id="reservation-confirm-title" class="text-lg font-semibold text-[#183B30]">
                {{ title || 'Cancel this reservation?' }}
              </h2>
              <p class="mt-2 text-sm leading-5 text-[#6B7280]">
                {{ message || 'The reservation status will change to Cancelled.' }}
              </p>
            </div>
          </div>
          <button
            type="button"
            :disabled="busy"
            aria-label="Close confirmation"
            class="rounded p-1 text-[#6B7280] hover:bg-[#F4F8F1]"
            @click="emit('cancel')"
          >
            <X :size="18" />
          </button>
        </div>

        <div class="mt-6 flex justify-end gap-2">
          <button
            type="button"
            :disabled="busy"
            class="rounded-lg border border-[#DCE6DC] px-4 py-2 text-sm font-medium text-[#183B30] hover:bg-[#F4F8F1]"
            @click="emit('cancel')"
          >
            {{ cancelLabel || 'Keep reservation' }}
          </button>
          <button
            type="button"
            :disabled="busy"
            class="rounded-lg bg-[#B42323] px-4 py-2 text-sm font-medium text-white hover:bg-[#991B1B] disabled:opacity-60"
            @click="emit('confirm')"
          >
            {{ busy ? 'Working...' : (confirmLabel || 'Cancel reservation') }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>
