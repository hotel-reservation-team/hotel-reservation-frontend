<!-- Manage rooms list page (KPIs+filter+table+alert) -->
<!-- src/views/rooms/RoomsView.vue -->
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import {
  AlertTriangle,
  BedDouble,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  DoorClosed,
  Eye,
  Pencil,
  Plus,
  Trash2,
  Search,
} from 'lucide-vue-next';
import { FLOOR_OPTIONS, roomService } from '../../../services/roomService';
import DeleteRoomModal from '../../../components/admin/rooms/DeleteRoomModal.vue';
import type { ApiRoomStatus, Room, RoomFilters, RoomStatus } from '../../../types/room';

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
const lastPage = ref<number>(1);
const total = ref<number>(0);
const pageSize = 6;
let latestRequest = 0;
let searchTimer: ReturnType<typeof setTimeout> | undefined;

const roomToDelete = ref<Room | null>(null);

function buildFilters(page: number): RoomFilters {
  const filters: RoomFilters = { page, per_page: pageSize };
  const search = searchQuery.value.trim();
  if (search) filters.search = search;
  if (selectedFloor.value !== 'ALL') filters.floor = Number(selectedFloor.value);
  if (selectedStatus.value !== 'ALL') {
    const status: Record<string, ApiRoomStatus> = {
      Available: 'available',
      Occupied: 'occupied',
      Maintenance: 'maintenance',
    };
    filters.status = status[selectedStatus.value];
  }
  return filters;
}

async function fetchRooms(page = currentPage.value): Promise<void> {
  currentPage.value = Math.max(1, Math.min(page, lastPage.value || 1));
  const requestId = ++latestRequest;
  loading.value = true;
  error.value = null;
  try {
    const result = await roomService.getPage(buildFilters(currentPage.value));
    if (requestId !== latestRequest) return;
    rooms.value = result.data;
    currentPage.value = result.current_page;
    lastPage.value = result.last_page;
    total.value = result.total;
  } catch (err) {
    if (requestId !== latestRequest) return;
    error.value = err instanceof Error ? err.message : 'Failed to load rooms.';
  } finally {
    if (requestId === latestRequest) loading.value = false;
  }
}

onMounted(() => {
  if (router.currentRoute.value.query.created === '1') {
    successMessage.value = 'Room created successfully.';
    void router.replace({ name: 'rooms' });
  }
  void fetchRooms();
});

const totalRoomsCount = computed<number>(() => total.value);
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

const housekeepingAlertRoom = computed<Room | undefined>(() =>
  rooms.value.find(
    (r) =>
      r.needsCleaningAlert ||
      (r.roomStatus === 'Available' && r.housekeepingStatus !== 'Ready')
  )
);

let skipNextFilterWatch = false;

watch([searchQuery, selectedFloor, selectedStatus], ([, floor, status], [, previousFloor, previousStatus]) => {
  if (skipNextFilterWatch) {
    skipNextFilterWatch = false;
    return;
  }

  if (searchTimer) clearTimeout(searchTimer);
  currentPage.value = 1;

  const filtersChanged = floor !== previousFloor || status !== previousStatus;
  if (filtersChanged) {
    void fetchRooms(1);
    return;
  }

  searchTimer = setTimeout(() => void fetchRooms(1), 300);
});

function clearSearchAndFilters(clearSearch: boolean, clearFilters: boolean): void {
  if (searchTimer) clearTimeout(searchTimer);
  skipNextFilterWatch = true;
  if (clearSearch) searchQuery.value = '';
  if (clearFilters) {
    selectedFloor.value = 'ALL';
    selectedStatus.value = 'ALL';
  }
  currentPage.value = 1;
  void fetchRooms(1);
}

onBeforeUnmount(() => {
  if (searchTimer) clearTimeout(searchTimer);
  latestRequest += 1;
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
    roomToDelete.value = null;
    await fetchRooms(currentPage.value);
    if (rooms.value.length === 0 && currentPage.value > 1) {
      await fetchRooms(currentPage.value - 1);
    }
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to delete room.';
    roomToDelete.value = null;
  } finally {
    deleting.value = false;
  }
}
</script>

<template>
  <section class="min-h-screen min-w-0 bg-[#F4F8F1] text-[#0F3D2E]">
    <div class="mx-auto min-w-0 max-w-7xl space-y-6">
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
          class="inline-flex items-center gap-2 rounded-lg bg-[#174A3A] px-4 py-2.5 mt-0 sm:mt-5 text-sm font-semibold text-white transition hover:bg-[#0F3D2E]"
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
        <div class="rounded-xl border border-[#DCE6DC] bg-white p-4 sm:p-5">
          <div class="flex items-center justify-between">
            <span class="text-xs font-medium text-[#6B7280]">Total rooms</span>
            <span class="flex h-7 w-7 items-center justify-center rounded-md bg-[#F2F7F2] text-[#174A3A]">
              <BedDouble class="h-4 w-4" :stroke-width="1.8" />
            </span>
          </div>
          <p class="mt-3 text-3xl font-bold text-[#0F3D2E]">{{ totalRoomsCount }}</p>
          <p class="mt-1.5 text-xs text-[#6B7280]">Across {{ FLOOR_OPTIONS.length }} floors</p>
        </div>

        <div class="rounded-xl border border-[#DCE6DC] bg-white p-4 sm:p-5">
          <div class="flex items-center justify-between">
            <span class="text-xs font-medium text-[#6B7280]">Available</span>
            <span class="flex h-7 w-7 items-center justify-center rounded-md bg-[#E9F6EC] text-[#1D6B3B]">
              <Check class="h-4 w-4" :stroke-width="2.2" />
            </span>
          </div>
          <p class="mt-3 text-3xl font-bold text-[#0F3D2E]">{{ availableRoomsCount }}</p>
          <p class="mt-1.5 text-xs text-[#6B7280]">{{ readyToCheckInCount }} ready for check-in</p>
        </div>

        <div class="rounded-xl border border-[#DCE6DC] bg-white p-4 sm:p-5">
          <div class="flex items-center justify-between">
            <span class="text-xs font-medium text-[#6B7280]">Occupied</span>
            <span class="flex h-7 w-7 items-center justify-center rounded-md bg-[#F2F7F2] text-[#174A3A]">
              <DoorClosed class="h-4 w-4" :stroke-width="1.8" />
            </span>
          </div>
          <p class="mt-3 text-3xl font-bold text-[#0F3D2E]">{{ occupiedRoomsCount }}</p>
          <p class="mt-1.5 text-xs text-[#6B7280]">{{ sellableSharePercent }}% of sellable rooms</p>
        </div>

        <div class="rounded-xl border border-[#DCE6DC] bg-white p-4 sm:p-5">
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
        class="rounded-xl border border-[#DCE6DC] bg-white px-6 py-10 text-center sm:px-10"
      >
        <div class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F2F7F2] text-[#174A3A]">
          <Search class="h-5 w-5" aria-hidden="true" />
        </div>
        <h2 class="mt-4 text-base font-semibold text-[#0F3D2E]">
          {{ searchQuery.trim() ? (selectedFloor !== 'ALL' || selectedStatus !== 'ALL' ? 'No rooms match your filters' : 'No rooms found') : (selectedFloor !== 'ALL' || selectedStatus !== 'ALL' ? 'No rooms match your filters' : 'No rooms in inventory') }}
        </h2>
        <p class="mt-1 text-sm text-[#6B7280]">
          {{ searchQuery.trim() ? (selectedFloor !== 'ALL' || selectedStatus !== 'ALL' ? 'Try changing your filters or clear them to see all rooms.' : "We couldn't find any rooms matching your search.") : (selectedFloor !== 'ALL' || selectedStatus !== 'ALL' ? 'Try changing your filters or clear them to see all rooms.' : 'Add your first room to manage availability and housekeeping status.') }}
        </p>
        <div v-if="searchQuery.trim() || selectedFloor !== 'ALL' || selectedStatus !== 'ALL'" class="mt-4 flex flex-wrap justify-center gap-2">
          <button
            v-if="searchQuery.trim() && (selectedFloor !== 'ALL' || selectedStatus !== 'ALL')"
            type="button"
            @click="clearSearchAndFilters(true, true)"
            class="inline-flex items-center rounded-lg bg-[#174A3A] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0F3D2E]"
          >
            Clear All
          </button>
          <button
            v-else-if="searchQuery.trim()"
            type="button"
            @click="clearSearchAndFilters(true, false)"
            class="inline-flex items-center rounded-lg bg-[#174A3A] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0F3D2E]"
          >
            Clear Search
          </button>
          <button
            v-else
            type="button"
            @click="clearSearchAndFilters(false, true)"
            class="inline-flex items-center rounded-lg bg-[#174A3A] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0F3D2E]"
          >
            Clear Filters
          </button>
        </div>
        <button
          v-else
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
        class="rounded-xl border border-[#DCE6DC] bg-white p-4 sm:p-5"
      >
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 class="text-base font-bold text-[#0F3D2E]">Room inventory</h2>
            <p class="mt-0.5 text-xs text-[#6B7280]">
              Select a room to review its details and housekeeping status.
            </p>
          </div>
          <span class="rounded-full bg-[#F2F7F2] px-3 py-1 text-xs font-medium text-[#174A3A]">
            {{ total }} rooms
          </span>
        </div>

        <!-- Search & Filters -->
        <div class="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center">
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
          v-if="rooms.length === 0"
          class="mt-4 rounded-lg border border-[#DCE6DC] bg-[#F6F9F4] py-8 text-center text-sm text-[#6B7280]"
        >
          No rooms match your current search or filters.
        </div>

        <!-- Table -->
        <div v-else class="mt-4 max-w-full overflow-x-auto overscroll-x-contain">
          <table class="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr class="border-b border-[#E5ECE5] text-xs font-medium text-[#6B7280]">
                <th class="py-3 pr-4">Room number</th>
                <th class="px-4 py-3">Room type</th>
                <th class="px-4 py-3">Floor</th>
                <th class="px-4 py-3">Capacity</th>
                <th class="px-4 py-3">Room status</th>
                <th class="px-8 py-3">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#EEF3EE]">
              <tr
                v-for="room in rooms"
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
                <td class="px-1 py-3.5">
                  <div class="flex items-center justify-start gap-1">
                    <button
                      type="button"
                      :aria-label="'View room ' + room.roomNumber"
                      title="View room"
                      @click="goToDetail(room)"
                      class="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#374151] transition hover:bg-[#F2F7F2] hover:text-[#0F3D2E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#174A3A]"
                    >
                      <Eye class="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      :aria-label="'Edit room ' + room.roomNumber"
                      title="Edit room"
                      @click="goToEdit(room)"
                      class="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#374151] transition hover:bg-[#F2F7F2] hover:text-[#0F3D2E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#174A3A]"
                    >
                      <Pencil class="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      v-if="canDeleteRoom(room)"
                      type="button"
                      :aria-label="'Delete room ' + room.roomNumber"
                      title="Delete room"
                      @click="openDeleteModal(room)"
                      class="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#DC2626] transition hover:bg-[#FEF2F2] hover:text-[#B91C1C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C]"
                    >
                      <Trash2 class="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Footer Count + Pagination -->
        <div class="mt-4 flex flex-col gap-3 border-t border-[#EEF3EE] pt-3 text-xs text-[#6B7280] sm:flex-row sm:items-center sm:justify-between">
          <span>Showing {{ total }} records</span>

          <div class="flex items-center gap-2">
            <button
              type="button"
              :disabled="currentPage <= 1"
              aria-label="Previous page"
              @click="fetchRooms(currentPage - 1)"
              class="rounded p-1 text-[#6B7280] hover:bg-[#F2F7F2] hover:text-[#0F3D2E] disabled:opacity-40"
            >
              <ChevronLeft class="h-4 w-4" />
            </button>
            <span class="font-semibold text-[#0F3D2E]">{{ currentPage }}</span>
            <button
              type="button"
              :disabled="currentPage >= lastPage"
              aria-label="Next page"
              @click="fetchRooms(currentPage + 1)"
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
