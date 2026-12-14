<!-- src/components/room-types/DeleteConfirmModal.vue -->
<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue';
import type { RoomType } from '../../../types/roomType';

const props = withDefaults(
  defineProps<{
    roomType: RoomType | null;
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
  if (!props.roomType) return false;
  return props.roomType.roomsCount === 0 && props.roomType.reservationsCount === 0;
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
      v-if="roomType"
      class="fixed inset-0 z-50 flex items-center justify-center bg-[#0F3D2E]/45 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      :aria-labelledby="'delete-modal-title'"
      @click.self="!submitting && emit('cancel')"
    >
      <div class="w-full max-w-lg rounded-2xl border border-[#DCE6DC] bg-white p-6 shadow-xl">
        <!-- Top Row: Warning Badge + Title + Close Button -->
        <div class="flex items-start justify-between gap-4">
          <div class="flex items-start gap-3.5">
            <div
              class="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]"
            >
              <!-- Warning Triangle Icon -->
              <svg
                class="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
            </div>

            <div>
              <p class="text-[11px] font-bold uppercase tracking-wider text-[#991B1B]">
                Confirm action
              </p>
              <h2
                id="delete-modal-title"
                class="mt-0.5 text-xl font-bold tracking-tight text-[#0F3D2E]"
              >
                Delete {{ roomType.name }}?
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
            <svg
              class="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <!-- Description -->
        <p class="mt-4 text-sm leading-relaxed text-[#6B7280]">
          <template v-if="canDelete">
            This removes the {{ roomType.status.toLowerCase() }} room type and its settings.
            It has no rooms or reservations, so existing inventory is unaffected.
          </template>
          <template v-else>
            This room type cannot be deleted while it still has assigned rooms or active
            reservations.
          </template>
        </p>

        <!-- Summary Box -->
        <div class="mt-4 rounded-xl border border-[#DCE6DC] bg-[#F6F9F4] px-4 py-3.5 text-sm">
          <div class="flex items-center justify-between gap-4">
            <span class="text-[#6B7280]">Room type</span>
            <span class="font-semibold text-[#0F3D2E]">
              {{ roomType.name }} · {{ roomType.code }}
            </span>
          </div>
          <div class="mt-2.5 flex items-center justify-between gap-4">
            <span class="text-[#6B7280]">Assigned rooms</span>
            <span class="font-semibold text-[#0F3D2E]">{{ roomType.roomsCount }}</span>
          </div>
        </div>

        <hr class="my-5 border-[#DCE6DC]" />

        <!-- Action Buttons -->
        <div class="flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            :disabled="submitting"
            @click="emit('cancel')"
            class="rounded-lg border border-[#D1D5DB] bg-white px-4 py-2.5 text-sm font-semibold text-[#0F3D2E] transition hover:bg-[#F4F8F1] disabled:opacity-50"
          >
            Keep room type
          </button>

          <button
            type="button"
            :disabled="!canDelete || submitting"
            @click="emit('confirm')"
            class="rounded-lg bg-[#991B1B] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#7F1D1D] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {{ submitting ? 'Deleting...' : 'Delete room type' }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>