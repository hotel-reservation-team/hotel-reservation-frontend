<!-- src/components/room-types/DeleteConfirmModal.vue -->
<script setup>
defineProps({
  itemName: { type: String, required: true },
  submitting: { type: Boolean, default: false },
});

const emit = defineEmits(['cancel', 'confirm']);
</script>

<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-[#0F3D2E]/40 p-4">
    <div class="w-full max-w-md rounded-xl border border-[#DCE6DC] bg-white p-6 shadow-xl">
      <h2 class="text-base font-semibold text-[#0F3D2E]">Delete room type</h2>
      <p class="mt-2 text-sm text-[#6B7280]">
        Are you sure you want to delete
        <span class="font-semibold text-[#0F3D2E]">{{ itemName }}</span>?
        This action cannot be undone.
      </p>
      <div class="mt-5 flex justify-end gap-2">
        <button
          type="button"
          @click="emit('cancel')"
          class="rounded-md border border-[#DCE6DC] bg-white px-4 py-2 text-xs font-medium text-[#174A3A] transition hover:bg-[#F4F8F1]"
        >
          Cancel
        </button>
        <button
          type="button"
          :disabled="submitting"
          @click="emit('confirm')"
          class="rounded-md bg-[#DC2626] px-4 py-2 text-xs font-medium text-white transition hover:bg-[#991B1B] disabled:opacity-50"
        >
          {{ submitting ? 'Deleting...' : 'Delete' }}
        </button>
      </div>
    </div>
  </div>
</template>