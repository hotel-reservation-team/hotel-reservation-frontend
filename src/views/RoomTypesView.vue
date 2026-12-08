<!-- src/views/RoomTypesView.vue -->
<script setup>
import { onMounted, ref } from 'vue';
import { useRoomTypes } from '../composables/useRoomTypes';
import RoomTypeFormModal from '../components/room-types/RoomTypeFormModal.vue';
import DeleteConfirmModal from '../components/room-types/DeleteConfirmModal.vue';

const emit = defineEmits(['view-rooms']);

const {
  roomTypes,
  filteredRoomTypes,
  capacityOptions,
  searchQuery,
  selectedCapacity,
  loading,
  submitting,
  error,
  fetchRoomTypes,
  createRoomType,
  updateRoomType,
  deleteRoomType,
  canDeleteRoomType,
} = useRoomTypes();

const isFormOpen = ref(false);
const editingItem = ref(null);
const itemToDelete = ref(null);

onMounted(() => {
  fetchRoomTypes();
});

function openCreateModal() {
  editingItem.value = null;
  isFormOpen.value = true;
}

function openEditModal(item) {
  editingItem.value = { ...item };
  isFormOpen.value = true;
}

async function handleSaveForm(formData) {
  const ok = editingItem.value
    ? await updateRoomType(editingItem.value.id, formData)
    : await createRoomType(formData);

  if (ok) {
    isFormOpen.value = false;
    editingItem.value = null;
  }
}

async function handleConfirmDelete() {
  if (!itemToDelete.value) return;
  const ok = await deleteRoomType(itemToDelete.value.id);
  if (ok) {
    itemToDelete.value = null;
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
          @click="openCreateModal"
          class="inline-flex items-center gap-2 rounded-md bg-[#174A3A] px-4 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-[#0F3D2E]"
        >
          <span>+</span>
          <span>Add room type</span>
        </button>
      </div>

      <!-- Error Banner -->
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
      <div
        v-if="loading"
        class="grid grid-cols-1 gap-5 md:grid-cols-3"
      >
        <div
          v-for="n in 3"
          :key="n"
          class="h-72 animate-pulse rounded-xl border border-[#DCE6DC] bg-white p-4"
        />
      </div>

      <!-- Empty State (no room types at all) -->
      <div
        v-else-if="roomTypes.length === 0"
        class="rounded-xl border border-dashed border-[#DCE6DC] bg-white p-10 text-center"
      >
        <h2 class="text-base font-semibold text-[#0F3D2E]">No room types yet</h2>
        <p class="mt-1 text-sm text-[#6B7280]">
          Get started by creating your first room category.
        </p>
        <button
          type="button"
          @click="openCreateModal"
          class="mt-4 rounded-md bg-[#174A3A] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#0F3D2E]"
        >
          + Add room type
        </button>
      </div>

      <template v-else>
        <!-- Catalog Section -->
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
                      {{ (item.facilities || []).join(' · ') || 'None' }}
                    </p>
                  </div>
                </div>
              </div>

              <div class="border-t border-[#DCE6DC] px-4 py-3">
                <div class="flex items-center justify-between text-xs">
                  <span class="text-[#6B7280]">
                    {{ item.capacity }} guests · {{ item.roomsCount }} rooms
                  </span>
                  <span class="text-sm font-semibold text-[#0F3D2E]">
                    ${{ item.baseRate }}
                    <span class="text-xs font-normal text-[#6B7280]">/ night</span>
                  </span>
                </div>

                <div class="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    @click="openEditModal(item)"
                    class="rounded-md border border-[#DCE6DC] bg-white px-3 py-1.5 text-xs font-medium text-[#174A3A] transition hover:bg-[#F4F8F1]"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    @click="emit('view-rooms', item)"
                    class="rounded-md border border-[#DCE6DC] bg-white px-3 py-1.5 text-xs font-medium text-[#174A3A] transition hover:bg-[#F4F8F1]"
                  >
                    View rooms
                  </button>
                </div>
              </div>
            </article>
          </div>
        </div>

        <!-- Table Section -->
        <div class="rounded-xl border border-[#DCE6DC] bg-white p-5 shadow-xs">
          <div class="mb-4">
            <h2 class="text-base font-semibold text-[#0F3D2E]">Room type list</h2>
            <p class="text-xs text-[#6B7280]">
              Only room types without assigned rooms or reservations can be deleted.
            </p>
          </div>

          <!-- Search & Capacity Filter -->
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
              <option
                v-for="cap in capacityOptions"
                :key="cap"
                :value="cap"
              >
                {{ cap }} guests
              </option>
            </select>
          </div>

          <!-- Filtered Empty State -->
          <div
            v-if="filteredRoomTypes.length === 0"
            class="rounded-lg border border-[#DCE6DC] bg-[#F4F8F1] py-8 text-center text-sm text-[#6B7280]"
          >
            No matching room types found for your filter.
          </div>

          <!-- Data Table -->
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
                  <td class="px-4 py-3 text-[#6B7280]">{{ item.roomsCount }} rooms</td>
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
                      @click="openEditModal(item)"
                      class="font-medium text-[#174A3A] hover:text-[#0F3D2E]"
                    >
                      Edit
                    </button>
                    <template v-if="canDeleteRoomType(item)">
                      <span class="mx-2 text-[#DCE6DC]">|</span>
                      <button
                        type="button"
                        @click="itemToDelete = item"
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

          <div class="mt-3 flex items-center justify-between text-xs text-[#6B7280]">
            <span>Showing {{ filteredRoomTypes.length }} records</span>
          </div>
        </div>
      </template>
    </div>

    <!-- Add / Edit Modal -->
    <RoomTypeFormModal
      v-if="isFormOpen"
      :initial-data="editingItem"
      :submitting="submitting"
      @close="isFormOpen = false"
      @save="handleSaveForm"
    />

    <!-- Delete Confirmation Modal -->
    <DeleteConfirmModal
      v-if="itemToDelete"
      :item-name="itemToDelete.name"
      :submitting="submitting"
      @cancel="itemToDelete = null"
      @confirm="handleConfirmDelete"
    />
  </section>
</template>