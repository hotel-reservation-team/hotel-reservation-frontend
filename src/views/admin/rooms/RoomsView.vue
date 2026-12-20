<!-- Manage rooms list page (KPIs+filter+table+alert) -->
<!-- src/views/rooms/RoomsView.vue -->
<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import {
  AlertTriangle,
  BedDouble,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  DoorClosed,
  Plus,
  Search,
} from 'lucide-vue-next';
import { FLOOR_OPTIONS, roomService } from '../../../services/roomService';
import DeleteRoomModal from '../../../components/admin/rooms/DeleteRoomModal.vue';
import type { Room, RoomStatus } from '../../../types/room';

const router = useRouter();

const rooms = ref<Room[]>([]);
const loading = ref<boolean>(false);
const successMessage = ref<string | null>(null);
const deleting = ref<boolean>(false);
const error = ref<string | null>(null);

const searchQuery = ref<string>('');
const selectedFloor = ref<string>('ALL');
const selectedStatus = ref<string>('ALL');
const currentPage = ref<number>(1);
const pageSize = 6;

const roomToDelete = ref<Room | null>(null);

async function fetchRooms(): Promise<void> {
  loading.value = true;
  error.value = null;
  try {
    rooms.value = await roomService.getRooms();
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to load rooms.';
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  if (router.currentRoute.value.query.created === '1') {
    successMessage.value = 'Room created successfully.';
    void router.replace({ name: 'rooms' });
  }
  void fetchRooms();
});

const totalRoomsCount = computed<number>(() => rooms.value.length);
const availableRoomsCount = computed<number>(
  () => rooms.value.filter((r) => r.roomStatus === 'Available').length
);
const readyToCheckInCount = computed<number>(
  () =>
    rooms.value.filter(
      (r) => r.roomStatus === 'Available' && r.housekeepingStatus === 'Ready'
    ).length
);
const occupiedRoomsCount = computed<number>(
  () => rooms.value.filter((r) => r.roomStatus === 'Occupied').length
);
const sellableSharePercent = computed<number>(() => {
  if (!totalRoomsCount.value) return 0;
  return Math.round((occupiedRoomsCount.value / totalRoomsCount.value) * 100);
});
const offlineRooms = computed<Room[]>(
  () => rooms.value.filter((r) => r.roomStatus === 'Maintenance')
);

const filteredRooms = computed<Room[]>(() => {
  const q = searchQuery.value.trim().toLowerCase();
  return rooms.value.filter((room) => {
    const matchesSearch =
      !q ||
      room.roomNumber.toLowerCase().includes(q) ||
      room.roomTypeName.toLowerCase().includes(q);
    const matchesFloor =
      selectedFloor.value === 'ALL' || String(room.floor) === selectedFloor.value;
    const matchesStatus =
      selectedStatus.value === 'ALL' || room.roomStatus === selectedStatus.value;
    return matchesSearch && matchesFloor && matchesStatus;
  });
});

const totalPages = computed<number>(() =>
  Math.max(1, Math.ceil(filteredRooms.value.length / pageSize))
);

const paginatedRooms = computed<Room[]>(() => {
  const start = (currentPage.value - 1) * pageSize;
  return filteredRooms.value.slice(start, start + pageSize);
});

const housekeepingAlertRoom = computed<Room | undefined>(() =>
  rooms.value.find(
    (r) =>
      r.needsCleaningAlert ||
      (r.roomStatus === 'Available' && r.housekeepingStatus !== 'Ready')
  )
);

watch([searchQuery, selectedFloor, selectedStatus], () => {
  currentPage.value = 1;
});

function canDeleteRoom(room: Room): boolean {
  return room.roomStatus !== 'Occupied' && room.futureAssignedStays === 0;
}

function statusPillClass(status: RoomStatus): string {
  switch (status) {
    case 'Available':
      return 'bg-[#E9F6EC] text-[#1D6B3B]';
    case 'Occupied':
      return 'bg-[#EEF2EE] text-[#174A3A]';
    case 'Maintenance':
      return 'bg-[#FDECEC] text-[#B91C1C]';
  }
}

function goToAddRoom(): void {
  router.push({ name: 'room-create' });
}

function goToDetail(room: Room): void {
  router.push({ name: 'room-detail', params: { id: room.id } });
}

function goToEdit(room: Room): void {
  router.push({ name: 'room-edit', params: { id: room.id } });
}

function openDeleteModal(room: Room): void {
  error.value = null;
  roomToDelete.value = room;
}

function closeDeleteModal(): void {
  if (deleting.value) return;
  roomToDelete.value = null;
}

async function handleConfirmDelete(): Promise<void> {
  if (!roomToDelete.value) return;
  deleting.value = true;
  error.value = null;
  try {
    const targetId = roomToDelete.value.id;
    await roomService.remove(targetId);
    rooms.value = rooms.value.filter((r) => r.id !== targetId);
    roomToDelete.value = null;
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to delete room.';
    roomToDelete.value = null;
  } finally {
    deleting.value = false;
  }
}
</script>

<template>
  <section class="bg-transparent text-[#0F3D2E]">
    <div class="mx-auto max-w-6xl space-y-6">
      <!-- Page Header -->
      <div class="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p class="text-[11px] font-bold uppercase tracking-wider text-[#174A3A]">
            Property inventory
          </p>
          <h1 class="mt-1 text-3xl font-bold tracking-tight text-[#0F3D2E]">
            Manage rooms
          </h1>
          <p class="mt-1 text-sm text-[#6B7280]">
            Track assignments, housekeeping readiness, and out-of-service inventory.
          </p>
        </div>

        <button
          type="button"
          @click="goToAddRoom"
          class="inline-flex items-center gap-2 rounded-lg bg-[#174A3A] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0F3D2E]"
        >
          <Plus class="h-4 w-4" :stroke-width="2.2" />
          <span>Add room</span>
        </button>
      </div>

      <div
        v-if="successMessage"
        class="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-3 text-sm text-[#166534]"
        role="status"
      >
        {{ successMessage }}
      </div>

      <!-- Error Banner -->
      <div
        v-if="error"
        class="flex items-center justify-between rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]"
      >
        <span>{{ error }}</span>
        <button
          type="button"
          @click="fetchRooms"
          class="font-semibold underline hover:text-[#7F1D1D]"
        >
          Retry
        </button>
      </div>

      <!-- KPI Summary Cards -->
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div class="rounded-xl border border-[#DCE6DC] bg-white p-5">
          <div class="flex items-center justify-between">
            <span class="text-xs font-medium text-[#6B7280]">Total rooms</span>
            <span class="flex h-7 w-7 items-center justify-center rounded-md bg-[#F2F7F2] text-[#174A3A]">
              <BedDouble class="h-4 w-4" :stroke-width="1.8" />
            </span>
          </div>
          <p class="mt-3 text-3xl font-bold text-[#0F3D2E]">{{ totalRoomsCount }}</p>
          <p class="mt-1.5 text-xs text-[#6B7280]">Across {{ FLOOR_OPTIONS.length }} floors</p>
        </div>

        <div class="rounded-xl border border-[#DCE6DC] bg-white p-5">
          <div class="flex items-center justify-between">
            <span class="text-xs font-medium text-[#6B7280]">Available</span>
            <span class="flex h-7 w-7 items-center justify-center rounded-md bg-[#E9F6EC] text-[#1D6B3B]">
              <Check class="h-4 w-4" :stroke-width="2.2" />
            </span>
          </div>
          <p class="mt-3 text-3xl font-bold text-[#0F3D2E]">{{ availableRoomsCount }}</p>
          <p class="mt-1.5 text-xs text-[#6B7280]">{{ readyToCheckInCount }} ready for check-in</p>
        </div>

        <div class="rounded-xl border border-[#DCE6DC] bg-white p-5">
          <div class="flex items-center justify-between">
            <span class="text-xs font-medium text-[#6B7280]">Occupied</span>
            <span class="flex h-7 w-7 items-center justify-center rounded-md bg-[#F2F7F2] text-[#174A3A]">
              <DoorClosed class="h-4 w-4" :stroke-width="1.8" />
            </span>
          </div>
          <p class="mt-3 text-3xl font-bold text-[#0F3D2E]">{{ occupiedRoomsCount }}</p>
          <p class="mt-1.5 text-xs text-[#6B7280]">{{ sellableSharePercent }}% of sellable rooms</p>
        </div>

        <div class="rounded-xl border border-[#DCE6DC] bg-white p-5">
          <div class="flex items-center justify-between">
            <span class="text-xs font-medium text-[#6B7280]">Offline</span>
            <span class="flex h-7 w-7 items-center justify-center rounded-md bg-[#FDECEC] text-[#B91C1C]">
              <AlertTriangle class="h-4 w-4" :stroke-width="1.8" />
            </span>
          </div>
          <p class="mt-3 text-3xl font-bold text-[#0F3D2E]">{{ offlineRooms.length }}</p>
          <p class="mt-1.5 text-xs text-[#6B7280]">
            {{ offlineRooms.length }} maintenance · housekeeping tracked separately
          </p>
        </div>
      </div>

      <!-- Loading State -->
      <div
        v-if="loading"
        class="space-y-3 rounded-xl border border-[#DCE6DC] bg-white p-6"
      >
        <div
          v-for="n in 4"
          :key="n"
          class="h-11 animate-pulse rounded-lg bg-[#F4F8F1]"
        />
      </div>

      <!-- Empty State -->
      <div
        v-else-if="!error && rooms.length === 0"
        class="rounded-xl border border-[#DCE6DC] bg-white p-10 text-center"
      >
        <h2 class="text-base font-semibold text-[#0F3D2E]">No rooms in inventory</h2>
        <p class="mt-1 text-sm text-[#6B7280]">
          Add your first room to manage availability and housekeeping status.
        </p>
        <button
          type="button"
          @click="goToAddRoom"
          class="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#174A3A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0F3D2E]"
        >
          <Plus class="h-4 w-4" />
          <span>Add room</span>
        </button>
      </div>

      <!-- Room Inventory Table Card -->
      <div
        v-else
        class="rounded-xl border border-[#DCE6DC] bg-white p-5"
      >
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 class="text-base font-bold text-[#0F3D2E]">Room inventory</h2>
            <p class="mt-0.5 text-xs text-[#6B7280]">
              Select a room to review its details and housekeeping status.
            </p>
          </div>
          <span class="rounded-full bg-[#F2F7F2] px-3 py-1 text-xs font-medium text-[#174A3A]">
            {{ rooms.length }} rooms
          </span>
        </div>

        <!-- Search & Filters -->
        <div class="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div class="relative w-full sm:max-w-xs">
            <Search
              class="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#6B7280]"
            />
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Search room number or type"
              class="w-full rounded-lg border border-[#DCE6DC] bg-white py-2 pr-3 pl-9 text-sm text-[#0F3D2E] placeholder:text-[#9CA3AF] focus:border-[#174A3A] focus:outline-none"
            />
          </div>

          <div class="relative">
            <select
              v-model="selectedFloor"
              aria-label="Filter by floor"
              class="appearance-none rounded-lg border border-[#DCE6DC] bg-white py-2 pr-8 pl-3.5 text-xs font-medium text-[#0F3D2E] focus:border-[#174A3A] focus:outline-none"
            >
              <option value="ALL">All floors</option>
              <option
                v-for="fl in FLOOR_OPTIONS"
                :key="fl"
                :value="String(fl)"
              >
                Level {{ fl }}
              </option>
            </select>
            <ChevronDown
              class="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#6B7280]"
            />
          </div>

          <div class="relative">
            <select
              v-model="selectedStatus"
              aria-label="Filter by room status"
              class="appearance-none rounded-lg border border-[#DCE6DC] bg-white py-2 pr-8 pl-3.5 text-xs font-medium text-[#0F3D2E] focus:border-[#174A3A] focus:outline-none"
            >
              <option value="ALL">All statuses</option>
              <option value="Available">Available</option>
              <option value="Occupied">Occupied</option>
              <option value="Maintenance">Maintenance</option>
            </select>
            <ChevronDown
              class="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#6B7280]"
            />
          </div>
        </div>

        <!-- Filtered Empty State -->
        <div
          v-if="paginatedRooms.length === 0"
          class="mt-4 rounded-lg border border-[#DCE6DC] bg-[#F6F9F4] py-8 text-center text-sm text-[#6B7280]"
        >
          No rooms match your current search or filters.
        </div>

        <!-- Table -->
        <div v-else class="mt-4 overflow-x-auto">
          <table class="w-full border-collapse text-left text-sm">
            <thead>
              <tr class="border-b border-[#E5ECE5] text-xs font-medium text-[#6B7280]">
                <th class="py-3 pr-4">Room number</th>
                <th class="px-4 py-3">Room type</th>
                <th class="px-4 py-3">Floor</th>
                <th class="px-4 py-3">Capacity</th>
                <th class="px-4 py-3">Room status</th>
                <th class="px-1 py-3">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#EEF3EE]">
              <tr
                v-for="room in paginatedRooms"
                :key="room.id"
                class="transition hover:bg-[#F8FBF7]"
              >
                <td class="py-3.5 pr-4 font-semibold text-[#0F3D2E]">
                  {{ room.roomNumber }}
                </td>
                <td class="px-4 py-3.5 text-[#374151]">
                  {{ room.roomTypeName }}
                </td>
                <td class="px-4 py-3.5 text-[#374151]">
                  Level {{ room.floor }}
                </td>
                <td class="px-4 py-3.5 text-[#374151]">
                  {{ room.capacity }} guests
                </td>
                <td class="px-4 py-3.5">
                  <span
                    class="inline-flex items-center rounded-md px-2.5 py-1 text-xs font-medium"
                    :class="statusPillClass(room.roomStatus)"
                  >
                    {{ room.roomStatus }}
                  </span>
                </td>
                <td class="px-1 py-3.5 text-xs font-medium whitespace-nowrap">
                  <button
                    type="button"
                    @click="goToDetail(room)"
                    class="text-[#374151] hover:text-[#0F3D2E] hover:underline"
                  >
                    View
                  </button>
                  <span class="mx-1.5 text-[#9CA3AF]">·</span>
                  <button
                    type="button"
                    @click="goToEdit(room)"
                    class="text-[#374151] hover:text-[#0F3D2E] hover:underline"
                  >
                    Edit
                  </button>
                  <template v-if="canDeleteRoom(room)">
                    <span class="mx-2 text-[#DCE6DC]">|</span>
                    <button
                      type="button"
                      @click="openDeleteModal(room)"
                      class="text-[#DC2626] hover:text-[#B91C1C] hover:underline"
                    >
                      Delete
                    </button>
                  </template>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Footer Count + Pagination -->
        <div class="mt-4 flex items-center justify-between border-t border-[#EEF3EE] pt-3 text-xs text-[#6B7280]">
          <span>Showing {{ filteredRooms.length }} records</span>

          <div class="flex items-center gap-2">
            <button
              type="button"
              :disabled="currentPage <= 1"
              aria-label="Previous page"
              @click="currentPage--"
              class="rounded p-1 text-[#6B7280] hover:bg-[#F2F7F2] hover:text-[#0F3D2E] disabled:opacity-40"
            >
              <ChevronLeft class="h-4 w-4" />
            </button>
            <span class="font-semibold text-[#0F3D2E]">{{ currentPage }}</span>
            <button
              type="button"
              :disabled="currentPage >= totalPages"
              aria-label="Next page"
              @click="currentPage++"
              class="rounded p-1 text-[#6B7280] hover:bg-[#F2F7F2] hover:text-[#0F3D2E] disabled:opacity-40"
            >
              <ChevronRight class="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <!-- Housekeeping Readiness Note Banner -->
      <div
        v-if="housekeepingAlertRoom"
        class="flex items-start gap-3 rounded-xl border border-[#F3DFB3] bg-[#FFFBEB] px-4 py-3.5"
      >
        <AlertTriangle
          class="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]"
          :stroke-width="2"
        />
        <div class="text-xs leading-relaxed">
          <p class="font-bold text-[#9A3412]">
            Availability is not housekeeping readiness
          </p>
          <p class="mt-0.5 text-[#B45309]">
            Room {{ housekeepingAlertRoom.roomNumber }} is vacant and sellable but still needs
            cleaning before it can be assigned.
          </p>
        </div>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <DeleteRoomModal
      :room="roomToDelete"
      :submitting="deleting"
      @cancel="closeDeleteModal"
      @confirm="handleConfirmDelete"
    />
  </section>
</template>
