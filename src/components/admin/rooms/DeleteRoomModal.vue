<!-- Delete confirmation modal (Lucide icons only) -->
 <!-- src/components/rooms/DeleteRoomModal.vue -->
<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue';
import { AlertTriangle, X } from 'lucide-vue-next';
import type { Room } from '../../types/room';

const props = withDefaults(
  defineProps<{
    room: Room | null;
    submitting?: boolean;
  }>(),
  {
    submitting: false,
  }
);

const emit = defineEmits<{
  (e: 'cancel'): void;
  (e: 'confirm'): void;
}>();

const canDelete = computed<boolean>(() => {
  if (!props.room) return false;
  return props.room.roomStatus !== 'Occupied' && props.room.futureAssignedStays === 0;
});

function handleKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && !props.submitting) {
    emit('cancel');
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown);
});
</script>

<template>
  <Teleport to="body">
    <div
      v-if="room"
      class="fixed inset-0 z-50 flex items-center justify-center bg-[#0F3D2E]/50 p-3 backdrop-blur-[1px] sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-room-title"
      @click.self="!submitting && emit('cancel')"
    >
      <div class="max-h-[calc(100dvh-1.5rem)] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#DCE6DC] bg-white p-4 shadow-xl sm:max-h-[calc(100dvh-2rem)] sm:p-6">
        <!-- Header Row -->
        <div class="flex items-start justify-between gap-4">
          <div class="flex items-start gap-3.5">
            <div
              class="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]"
            >
              <AlertTriangle class="h-5 w-5" :stroke-width="2" />
            </div>

            <div>
              <p class="text-[11px] font-bold uppercase tracking-wider text-[#991B1B]">
                Confirm action
              </p>
              <h2
                id="delete-room-title"
                class="mt-0.5 text-xl font-bold tracking-tight text-[#0F3D2E]"
              >
                Delete room {{ room.roomNumber }}?
              </h2>
            </div>
          </div>

          <button
            type="button"
            :disabled="submitting"
            aria-label="Close modal"
            @click="emit('cancel')"
            class="rounded-md p-1 text-[#6B7280] transition hover:bg-[#F4F8F1] hover:text-[#0F3D2E] disabled:opacity-50"
          >
            <X class="h-5 w-5" :stroke-width="2" />
          </button>
        </div>

        <!-- Helper Copy -->
        <p class="mt-4 text-sm leading-relaxed text-[#6B7280]">
          This removes room {{ room.roomNumber }} from active inventory. It has no current or
          future assigned stays. Historical records stay available in reports.
        </p>

        <!-- Summary Box -->
        <div class="mt-4 rounded-xl border border-[#DCE6DC] bg-[#F6F9F4] px-4 py-3.5 text-sm">
          <div class="flex items-center justify-between gap-4">
            <span class="text-[#6B7280]">Room</span>
            <span class="font-semibold text-[#0F3D2E]">
              {{ room.roomNumber }} · {{ room.roomTypeName }}
            </span>
          </div>
          <div class="mt-2.5 flex items-center justify-between gap-4">
            <span class="text-[#6B7280]">Future assigned stays</span>
            <span class="font-semibold text-[#0F3D2E]">{{ room.futureAssignedStays }}</span>
          </div>
        </div>

        <hr class="my-5 border-[#DCE6DC]" />

        <!-- Actions -->
        <div class="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:justify-end sm:gap-3">
          <button
            type="button"
            :disabled="submitting"
            @click="emit('cancel')"
            class="w-full rounded-lg border border-[#D1D5DB] bg-white px-4 py-2.5 text-sm font-semibold sm:w-auto text-[#0F3D2E] transition hover:bg-[#F4F8F1] disabled:opacity-50"
          >
            Keep room
          </button>

          <button
            type="button"
            :disabled="!canDelete || submitting"
            @click="emit('confirm')"
            class="w-full rounded-lg bg-[#991B1B] px-4 py-2.5 text-sm font-semibold sm:w-auto text-white shadow-xs transition hover:bg-[#7F1D1D] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {{ submitting ? 'Deleting...' : 'Delete room' }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>