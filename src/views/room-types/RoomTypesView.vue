<!-- src/views/room-types/RoomTypesView.vue -->
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { roomTypeService } from '../../services/roomTypeService';
import type { RoomType } from '../../types/roomType';
import DeleteConfirmModal from '../../components/room-types/DeleteConfirmModal.vue';

const router = useRouter();

const roomTypes = ref<RoomType[]>([]);
const loading = ref<boolean>(false);
const deleting = ref<boolean>(false);
const error = ref<string | null>(null);
const itemToDelete = ref<RoomType | null>(null);

const searchQuery = ref<string>('');
const selectedCapacity = ref<string>('ALL');

const capacityOptions = computed<number[]>(() => {
  return [...new Set(roomTypes.value.map((r) => Number(r.capacity)))].sort(
    (a, b) => a - b
  );
});

const filteredRoomTypes = computed<RoomType[]>(() => {
  return roomTypes.value.filter((item) => {
    const q = searchQuery.value.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.code.toLowerCase().includes(q);

    const matchesCapacity =
      selectedCapacity.value === 'ALL' ||
      Number(item.capacity) === Number(selectedCapacity.value);

    return matchesSearch && matchesCapacity;
  });
});

async function fetchRoomTypes(): Promise<void> {
  loading.value = true;
  error.value = null;
  try {
    roomTypes.value = await roomTypeService.getAll();
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to load room types.';
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  fetchRoomTypes();
});

function canDelete(item: RoomType): boolean {
  return (item.roomsCount ?? 0) === 0 && (item.reservationsCount ?? 0) === 0;
}

function goToCreate(): void {
  router.push({ name: 'room-type-create' });
}

function goToDetail(id: string | number): void {
  router.push({ name: 'room-type-detail', params: { id: String(id) } });
}

function goToEdit(id: string | number): void {
  router.push({ name: 'room-type-edit', params: { id: String(id) } });
}

function openDeleteModal(item: RoomType): void {
  error.value = null;
  itemToDelete.value = item;
}

function closeDeleteModal(): void {
  if (deleting.value) return;
  itemToDelete.value = null;
}

async function handleConfirmDelete(): Promise<void> {
  if (!itemToDelete.value) return;
  deleting.value = true;
  error.value = null;

  try {
    const targetId = itemToDelete.value.id;
    await roomTypeService.remove(targetId);
    roomTypes.value = roomTypes.value.filter((item) => item.id !== targetId);
    itemToDelete.value = null;
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to delete room type.';
    itemToDelete.value = null;
  } finally {
    deleting.value = false;
  }
}
</script>

<template>
  <section class="min-h-screen bg-[#F4F8F1] px-6 py-6 text-[#0F3D2E]">
    <div class="mx-auto max-w-6xl space-y-6">
      <!-- Page Header -->
      <div class="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p class="text-[11px] font-semibold uppercase tracking-wider text-[#174A3A]">
            Property Inventory
          </p>
          <h1 class="mt-1 text-3xl font-bold tracking-tight text-[#0F3D2E]">
            Manage room types
          </h1>
          <p class="mt-1 text-sm text-[#6B7280]">
            Manage room descriptions, guest capacity, facilities, images, and base rates.
          </p>
        </div>

        <button
          type="button"
          @click="goToCreate"
          class="inline-flex items-center gap-2 rounded-md bg-[#174A3A] px-4 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-[#0F3D2E]"
        >
          <span>+</span>
          <span>Add room type</span>
        </button>
      </div>

      <!-- Error State -->
      <div
        v-if="error"
        class="flex items-center justify-between rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]"
      >
        <span>{{ error }}</span>
        <button
          type="button"
          @click="fetchRoomTypes"
          class="font-medium underline hover:text-[#DC2626]"
        >
          Retry
        </button>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="grid grid-cols-1 gap-5 md:grid-cols-3">
        <div
          v-for="n in 3"
          :key="n"
          class="h-72 animate-pulse rounded-xl border border-[#DCE6DC] bg-white p-4"
        />
      </div>

      <!-- Empty State -->
      <div
        v-else-if="roomTypes.length === 0"
        class="rounded-xl border border-dashed border-[#DCE6DC] bg-white p-10 text-center"
      >
        <h2 class="text-base font-semibold text-[#0F3D2E]">No room types yet</h2>
        <p class="mt-1 text-sm text-[#6B7280]">
          Create your first room category to get started.
        </p>
        <button
          type="button"
          @click="goToCreate"
          class="mt-4 rounded-md bg-[#174A3A] px-4 py-2 text-sm font-medium text-white hover:bg-[#0F3D2E]"
        >
          + Add room type
        </button>
      </div>

      <template v-else>
        <!-- Room Type Catalog -->
        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <div>
              <h2 class="text-base font-semibold text-[#0F3D2E]">Room type catalog</h2>
              <p class="text-xs text-[#6B7280]">
                Guest-facing room categories and their inventory settings.
              </p>
            </div>
            <span class="text-xs font-medium text-[#6B7280]">
              {{ roomTypes.length }} types
            </span>
          </div>

          <div class="grid grid-cols-1 gap-5 md:grid-cols-3">
            <article
              v-for="item in roomTypes"
              :key="item.id"
              class="flex flex-col justify-between overflow-hidden rounded-xl border border-[#DCE6DC] bg-white shadow-xs"
            >
              <div>
                <div class="h-44 w-full bg-[#F4F8F1]">
                  <img
                    v-if="item.imageUrl"
                    :src="item.imageUrl"
                    :alt="item.name"
                    class="h-full w-full object-cover"
                  />
                  <div
                    v-else
                    class="flex h-full w-full items-center justify-center text-xs text-[#6B7280]"
                  >
                    No image provided
                  </div>
                </div>

                <div class="p-4">
                  <div class="flex items-center justify-between gap-2">
                    <h3 class="text-base font-semibold text-[#0F3D2E]">{{ item.name }}</h3>
                    <span class="rounded border border-[#DCE6DC] bg-[#F4F8F1] px-2 py-0.5 font-mono text-[11px] font-medium text-[#174A3A]">
                      {{ item.code }}
                    </span>
                  </div>

                  <p class="mt-1.5 line-clamp-2 text-xs text-[#6B7280]">
                    {{ item.description }}
                  </p>

                  <div class="mt-3">
                    <p class="text-[10px] font-semibold uppercase tracking-wider text-[#6B7280]">
                      Facilities
                    </p>
                    <p class="mt-0.5 text-xs text-[#0F3D2E]">
                      {{ (item.facilities ?? []).join(' · ') || 'None' }}
                    </p>
                  </div>
                </div>
              </div>

              <div class="border-t border-[#DCE6DC] px-4 py-3">
                <div class="flex items-center justify-between text-xs">
                  <span class="text-[#6B7280]">
                    {{ item.capacity }} guests · {{ item.roomsCount ?? 0 }} rooms
                  </span>
                  <span class="text-sm font-semibold text-[#0F3D2E]">
                    ${{ item.baseRate }}
                    <span class="text-xs font-normal text-[#6B7280]">/ night</span>
                  </span>
                </div>

                <div class="mt-3 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    @click="goToDetail(item.id)"
                    class="rounded-md border border-[#DCE6DC] bg-white px-3 py-1.5 text-xs font-medium text-[#174A3A] hover:bg-[#F4F8F1]"
                  >
                    View detail
                  </button>
                  <button
                    type="button"
                    @click="goToEdit(item.id)"
                    class="rounded-md border border-[#DCE6DC] bg-white px-3 py-1.5 text-xs font-medium text-[#174A3A] hover:bg-[#F4F8F1]"
                  >
                    Edit
                  </button>
                </div>
              </div>
            </article>
          </div>
        </div>

        <!-- Room Type List Table -->
        <div class="rounded-xl border border-[#DCE6DC] bg-white p-5 shadow-xs">
          <div class="mb-4">
            <h2 class="text-base font-semibold text-[#0F3D2E]">Room type list</h2>
            <p class="text-xs text-[#6B7280]">
              Only room types without assigned rooms or reservations can be deleted.
            </p>
          </div>

          <div class="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Search room type or code"
              class="w-full rounded-md border border-[#D1D5DB] bg-white px-3 py-2 text-sm text-[#0F3D2E] placeholder:text-[#6B7280] focus:border-[#174A3A] focus:outline-none sm:max-w-md"
            />

            <select
              v-model="selectedCapacity"
              class="rounded-md border border-[#D1D5DB] bg-white px-3 py-2 text-sm text-[#0F3D2E] focus:border-[#174A3A] focus:outline-none"
            >
              <option value="ALL">All capacities</option>
              <option v-for="cap in capacityOptions" :key="cap" :value="String(cap)">
                {{ cap }} guests
              </option>
            </select>
          </div>

          <div
            v-if="filteredRoomTypes.length === 0"
            class="rounded-lg border border-[#DCE6DC] bg-[#F4F8F1] py-8 text-center text-sm text-[#6B7280]"
          >
            No matching room types found for your filter.
          </div>

          <div v-else class="overflow-x-auto">
            <table class="w-full border-collapse text-left text-sm">
              <thead>
                <tr class="border-b border-[#DCE6DC] text-xs font-medium text-[#6B7280]">
                  <th class="py-2.5 pr-4">Room type</th>
                  <th class="px-4 py-2.5">Code</th>
                  <th class="px-4 py-2.5">Capacity</th>
                  <th class="px-4 py-2.5">Inventory</th>
                  <th class="px-4 py-2.5">Status</th>
                  <th class="py-2.5 pl-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#DCE6DC]">
                <tr
                  v-for="item in filteredRoomTypes"
                  :key="item.id"
                  class="transition hover:bg-[#F4F8F1]/60"
                >
                  <td class="py-3 pr-4 font-medium text-[#0F3D2E]">{{ item.name }}</td>
                  <td class="px-4 py-3 font-mono text-xs text-[#6B7280]">{{ item.code }}</td>
                  <td class="px-4 py-3 text-[#6B7280]">{{ item.capacity }} guests</td>
                  <td class="px-4 py-3 text-[#6B7280]">{{ item.roomsCount ?? 0 }} rooms</td>
                  <td class="px-4 py-3">
                    <span
                      class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium"
                      :class="
                        item.status === 'Active'
                          ? 'border border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]'
                          : 'bg-[#FFFBEB] text-[#92400E]'
                      "
                    >
                      {{ item.status }}
                    </span>
                  </td>
                  <td class="py-3 pl-4 text-right text-xs">
                    <button
                      type="button"
                      @click="goToDetail(item.id)"
                      class="font-medium text-[#174A3A] hover:text-[#0F3D2E]"
                    >
                      Detail
                    </button>
                    <span class="mx-2 text-[#DCE6DC]">|</span>
                    <button
                      type="button"
                      @click="goToEdit(item.id)"
                      class="font-medium text-[#174A3A] hover:text-[#0F3D2E]"
                    >
                      Edit
                    </button>
                    <template v-if="canDelete(item)">
                      <span class="mx-2 text-[#DCE6DC]">|</span>
                      <button
                        type="button"
                        @click="openDeleteModal(item)"
                        class="font-medium text-[#DC2626] hover:text-[#991B1B]"
                      >
                        Delete
                      </button>
                    </template>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="mt-3 text-xs text-[#6B7280]">
            Showing {{ filteredRoomTypes.length }} records
          </div>
        </div>
      </template>
    </div>

    <DeleteConfirmModal
      :room-type="itemToDelete"
      :submitting="deleting"
      @cancel="closeDeleteModal"
      @confirm="handleConfirmDelete"
    />
  </section>
</template>
<!-- my next work:
 1.edit pages: edit room type, add room type, detail room type
  -->