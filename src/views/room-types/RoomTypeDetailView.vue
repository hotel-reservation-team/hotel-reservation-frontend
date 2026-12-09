<!-- src/views/room-types/RoomTypeDetailView.vue -->
<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { roomTypeService } from '../../services/roomTypeService';
import type { RoomType } from '../../types/roomType';

const route = useRoute();
const router = useRouter();

const roomType = ref<RoomType | null>(null);
const loading = ref<boolean>(false);
const error = ref<string | null>(null);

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
    error.value = err instanceof Error ? err.message : 'Failed to load room type details.';
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <section class="min-h-screen bg-[#F4F8F1] px-6 py-6 text-[#0F3D2E]">
    <div class="mx-auto max-w-4xl space-y-6">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          @click="router.push({ name: 'room-types' })"
          class="rounded-md border border-[#DCE6DC] bg-white px-3.5 py-2 text-xs font-medium text-[#174A3A] hover:bg-[#F4F8F1]"
        >
          ← Back to room types
        </button>

        <button
          v-if="roomType"
          type="button"
          @click="router.push({ name: 'room-type-edit', params: { id: roomType.id } })"
          class="rounded-md bg-[#174A3A] px-4 py-2 text-xs font-medium text-white hover:bg-[#0F3D2E]"
        >
          Edit room type
        </button>
      </div>

      <div
        v-if="error"
        class="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]"
      >
        {{ error }}
      </div>

      <div
        v-else-if="loading"
        class="h-96 animate-pulse rounded-xl border border-[#DCE6DC] bg-white p-6"
      />

      <div
        v-else-if="roomType"
        class="overflow-hidden rounded-xl border border-[#DCE6DC] bg-white shadow-xs"
      >
        <div class="h-64 w-full bg-[#F4F8F1]">
          <img
            v-if="roomType.imageUrl"
            :src="roomType.imageUrl"
            :alt="roomType.name"
            class="h-full w-full object-cover"
          />
          <div
            v-else
            class="flex h-full w-full items-center justify-center text-sm text-[#6B7280]"
          >
            No image available
          </div>
        </div>

        <div class="space-y-5 p-6">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span class="rounded border border-[#DCE6DC] bg-[#F4F8F1] px-2 py-0.5 font-mono text-xs font-medium text-[#174A3A]">
                {{ roomType.code }}
              </span>
              <h1 class="mt-2 text-2xl font-bold text-[#0F3D2E]">{{ roomType.name }}</h1>
            </div>
            <span
              class="rounded-full px-3 py-1 text-xs font-medium"
              :class="
                roomType.status === 'Active'
                  ? 'border border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]'
                  : 'bg-[#FFFBEB] text-[#92400E]'
              "
            >
              {{ roomType.status }}
            </span>
          </div>

          <p class="text-sm text-[#6B7280]">{{ roomType.description || 'No description provided.' }}</p>

          <div class="grid grid-cols-1 gap-4 border-y border-[#DCE6DC] py-4 text-sm sm:grid-cols-3">
            <div>
              <p class="text-xs text-[#6B7280]">Base rate</p>
              <p class="mt-1 font-semibold text-[#0F3D2E]">${{ roomType.baseRate }} / night</p>
            </div>
            <div>
              <p class="text-xs text-[#6B7280]">Max capacity</p>
              <p class="mt-1 font-semibold text-[#0F3D2E]">{{ roomType.capacity }} guests</p>
            </div>
            <div>
              <p class="text-xs text-[#6B7280]">Assigned rooms</p>
              <p class="mt-1 font-semibold text-[#0F3D2E]">
                {{ roomType.roomsCount }} rooms ({{ roomType.reservationsCount }} active reservations)
              </p>
            </div>
          </div>

          <div>
            <h2 class="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
              Facilities
            </h2>
            <div class="mt-2 flex flex-wrap gap-2">
              <span
                v-for="fac in roomType.facilities"
                :key="fac"
                class="rounded-md border border-[#DCE6DC] bg-[#F4F8F1] px-3 py-1 text-xs font-medium text-[#174A3A]"
              >
                {{ fac }}
              </span>
              <span v-if="roomType.facilities.length === 0" class="text-xs text-[#6B7280]">
                No facilities listed.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>