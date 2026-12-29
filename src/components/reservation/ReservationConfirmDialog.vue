<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue';
import { AlertTriangle, CheckCircle2, LoaderCircle, X } from 'lucide-vue-next';

const props = withDefaults(
  defineProps<{
    open: boolean;
    busy?: boolean;
    title?: string;
    message?: string;
    confirmLabel?: string;
    cancelLabel?: string;
    variant?: 'danger' | 'primary';
  }>(),
  {
    busy: false,
    variant: 'danger',
  }
);

const emit = defineEmits<{
  cancel: [];
  confirm: [];
}>();

const iconClasses = computed(() =>
  props.variant === 'primary'
    ? 'border-[#CDE7D2] bg-[#EFF5F0] text-[#174A3A]'
    : 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]'
);

const confirmButtonClasses = computed(() =>
  props.variant === 'primary'
    ? 'bg-[#174A3A] hover:bg-[#103F31]'
    : 'bg-[#B42323] hover:bg-[#991B1B]'
);

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && props.open && !props.busy) {
    emit('cancel');
  }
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
            <span
              class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border"
              :class="iconClasses"
            >
              <CheckCircle2 v-if="variant === 'primary'" :size="20" />
              <AlertTriangle v-else :size="20" />
            </span>
            <div>
              <h2 id="reservation-confirm-title" class="text-lg font-semibold text-[#183B30]">
                {{ title || 'Cancel this reservation?' }}
              </h2>
              <p class="mt-2 text-sm leading-5 text-[#6B7280]">
                {{ message || 'The reservation status will change to cancelled.' }}
              </p>
            </div>
          </div>
          <button
            type="button"
            :disabled="busy"
            aria-label="Close confirmation"
            class="rounded p-1 text-[#6B7280] hover:bg-[#F4F8F1] disabled:opacity-50"
            @click="emit('cancel')"
          >
            <X :size="18" />
          </button>
        </div>

        <div class="mt-6 flex justify-end gap-2">
          <button
            type="button"
            :disabled="busy"
            class="rounded-lg border border-[#DCE6DC] px-4 py-2 text-sm font-medium text-[#183B30] hover:bg-[#F4F8F1] disabled:opacity-50"
            @click="emit('cancel')"
          >
            {{ cancelLabel || 'Keep reservation' }}
          </button>
          <button
            type="button"
            :disabled="busy"
            class="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
            :class="confirmButtonClasses"
            @click="emit('confirm')"
          >
            <LoaderCircle v-if="busy" :size="15" class="animate-spin" />
            {{ busy ? 'Processing...' : (confirmLabel || 'Cancel reservation') }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>
