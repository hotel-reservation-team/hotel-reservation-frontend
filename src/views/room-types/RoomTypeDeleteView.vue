<!-- src/views/room-types/RoomTypeDeleteView.vue -->
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { roomTypeService } from '../../services/roomTypeService';
import type { RoomType } from '../../types/roomType';

const route = useRoute();
const router = useRouter();

const roomType = ref<RoomType | null>(null);
const loading = ref<boolean>(false);
const deleting = ref<boolean>(false);
const error = ref<string | null>(null);

const canDelete = computed<boolean>(() => {
  if (!roomType.value) return false;
  return roomType.value.roomsCount === 0 && roomType.value.reservationsCount === 0;
});

onMounted(async () => {
  const id = String(route.params.id ?? '');
  if (!id) {
    error.value = 'Missing room type ID.';
    return;
  }
  loading.value = true;
  error.value = null;
  try {
    roomType.value = await roomTypeService.getById(id);
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to load room type.';
  } finally {
    loading.value = false;
  }
});

async function handleDelete(): Promise<void> {
  if (!roomType.value || !canDelete.value) return;
  deleting.value = true;
  error.value = null;
  try {
    await roomTypeService.remove(roomType.value.id);
    await router.push({ name: 'room-types' });
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to delete room type.';
  } finally {
    deleting.value = false;
  }
}

function goBack(): void {
  router.push({ name: 'room-types' });
}
</script>

<template>
  <section class="min-h-screen bg-[#F4F8F1] px-6 py-6 text-[#0F3D2E]">
    <div class="mx-auto max-w-xl space-y-6">
      <div>
        <p class="text-[11px] font-semibold uppercase tracking-wider text-[#174A3A]">
          Property Inventory
        </p>
        <h1 class="mt-1 text-2xl font-bold text-[#0F3D2E]">Delete room type</h1>
      </div>

      <div
        v-if="error"
        class="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]"
      >
        {{ error }}
      </div>

      <div
        v-if="loading"
        class="h-48 animate-pulse rounded-xl border border-[#DCE6DC] bg-white p-6"
      />

      <div
        v-else-if="roomType"
        class="space-y-4 rounded-xl border border-[#DCE6DC] bg-white p-6 shadow-xs"
      >
        <p class="text-sm text-[#6B7280]">
          You are about to delete
          <span class="font-semibold text-[#0F3D2E]">{{ roomType.name }}</span>
          (<span class="font-mono text-xs">{{ roomType.code }}</span>).
        </p>

        <div
          v-if="!canDelete"
          class="rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs text-[#991B1B]"
        >
          This room type cannot be deleted because it has {{ roomType.roomsCount }} assigned room(s)
          and {{ roomType.reservationsCount }} reservation(s).
        </div>

        <div class="flex justify-end gap-2 pt-2">
          <button
            type="button"
            @click="goBack"
            class="rounded-md border border-[#DCE6DC] bg-white px-4 py-2 text-xs font-medium text-[#174A3A] hover:bg-[#F4F8F1]"
          >
            Cancel
          </button>
          <button
            type="button"
            :disabled="!canDelete || deleting"
            @click="handleDelete"
            class="rounded-md bg-[#DC2626] px-4 py-2 text-xs font-medium text-white hover:bg-[#991B1B] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {{ deleting ? 'Deleting...' : 'Confirm delete' }}
          </button>
        </div>
      </div>
    </div>
  </section>
</template>