<!-- src/views/room-types/RoomTypesView.vue -->
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import {
  ChevronLeft,
  ChevronRight,
  CircleDot,
  DollarSign,
  Eye,
  Pencil,
  Plus,
  Search,
  SlidersHorizontal,
  Trash2,
  Users,
  X,
} from 'lucide-vue-next';
import { roomTypeService } from '../../../services/roomTypeService';
import type { RoomTypeFilters } from '../../../services/roomTypeService';
import type { RoomType } from '../../../types/roomType';
import DeleteConfirmModal from '../../../components/admin/room-types/DeleteConfirmModal.vue';
import RoomTypePageHeader from '../../../components/admin/room-types/RoomTypePageHeader.vue';
import RoomTypeStatusBadge from '../../../components/admin/room-types/RoomTypeStatusBadge.vue';
import RoomTypeNotice from '../../../components/admin/room-types/RoomTypeNotice.vue';

const router = useRouter();

const roomTypes = ref<RoomType[]>([]);
const loading = ref<boolean>(false);
const deleting = ref<boolean>(false);
const error = ref<string | null>(null);
const successMessage = ref<string | null>(null);
const itemToDelete = ref<RoomType | null>(null);

const searchQuery = ref<string>('');
const selectedStatus = ref<'ALL' | 'active' | 'inactive'>('ALL');
const selectedCapacity = ref<string>('');
const minRate = ref<number | ''>('');
const maxRate = ref<number | ''>('');
const perPage = ref<number>(9);
const currentPage = ref<number>(1);
const lastPage = ref<number>(1);
const total = ref<number>(0);

const hasFilters = computed<boolean>(() =>
  Boolean(
    searchQuery.value.trim() ||
      selectedStatus.value !== 'ALL' ||
      selectedCapacity.value ||
      minRate.value !== '' ||
      maxRate.value !== ''
  )
);
const rangeStart = computed<number>(() =>
  total.value === 0 ? 0 : (currentPage.value - 1) * perPage.value + 1
);
const rangeEnd = computed<number>(() =>
  Math.min(currentPage.value * perPage.value, total.value)
);

let latestRequest = 0;
let filterTimer: ReturnType<typeof setTimeout> | undefined;

function buildFilters(page: number): RoomTypeFilters {
  const filters: RoomTypeFilters = {
    page,
    per_page: perPage.value,
  };
  const search = searchQuery.value.trim();

  if (search) filters.search = search;
  if (selectedStatus.value !== 'ALL') filters.status = selectedStatus.value;
  if (selectedCapacity.value) filters.capacity = selectedCapacity.value;

  const minimum = minRate.value;
  const maximum = maxRate.value;
  if (minimum !== '' && Number.isFinite(minimum)) filters.min_rate = minimum;
  if (maximum !== '' && Number.isFinite(maximum)) filters.max_rate = maximum;

  return filters;
}

async function fetchRoomTypes(page = currentPage.value): Promise<void> {
  currentPage.value = Math.max(1, page);
  const requestId = ++latestRequest;
  loading.value = true;
  error.value = null;

  try {
    const result = await roomTypeService.getPage(buildFilters(currentPage.value));
    if (requestId !== latestRequest) return;

    roomTypes.value = result.data;
    currentPage.value = result.current_page;
    perPage.value = result.per_page;
    total.value = result.total;
    lastPage.value = result.last_page;
  } catch (err) {
    if (requestId !== latestRequest) return;
    error.value = err instanceof Error ? err.message : 'Failed to load room types.';
  } finally {
    if (requestId === latestRequest) loading.value = false;
  }
}

watch(
  [searchQuery, selectedStatus, selectedCapacity, minRate, maxRate, perPage],
  () => {
    if (filterTimer) clearTimeout(filterTimer);
    filterTimer = setTimeout(() => {
      void fetchRoomTypes(1);
    }, 300);
  }
);

onMounted(() => {
  void fetchRoomTypes(1);
});

onBeforeUnmount(() => {
  if (filterTimer) clearTimeout(filterTimer);
  latestRequest += 1;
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
  successMessage.value = null;
  itemToDelete.value = item;
}

function closeDeleteModal(): void {
  if (deleting.value) return;
  itemToDelete.value = null;
}

async function handleConfirmDelete(): Promise<void> {
  if (deleting.value || !itemToDelete.value) return;
  deleting.value = true;
  error.value = null;

  try {
    const targetId = itemToDelete.value.id;
    await roomTypeService.remove(targetId);
    successMessage.value = 'Room type deleted successfully.';
    itemToDelete.value = null;

    if (roomTypes.value.length === 1 && currentPage.value > 1) {
      currentPage.value -= 1;
    }
    await fetchRoomTypes(currentPage.value);
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to delete room type.';
    itemToDelete.value = null;
  } finally {
    deleting.value = false;
  }
}

function clearFilters(): void {
  searchQuery.value = '';
  selectedStatus.value = 'ALL';
  selectedCapacity.value = '';
  minRate.value = '';
  maxRate.value = '';
  perPage.value = 9;
}
</script>

<template>
  <section class="min-h-screen min-w-0 bg-[#F4F8F1] text-[#0F3D2E]">
    <div class="mx-auto min-w-0 max-w-7xl space-y-6">
      <RoomTypePageHeader
        title="Room Type List"
        description="Organize room categories, guest capacity, inventory, and nightly rates."
      >
        <template #actions>
          <button
            type="button"
            @click="goToCreate"
            class="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#174A3A] px-4 py-2.5 mt-0 sm:mt-5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0F3D2E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#174A3A]"
          >
            <Plus class="h-4 w-4" aria-hidden="true" />
            <span>Add Room Type</span>
          </button>
        </template>
      </RoomTypePageHeader>

      <RoomTypeNotice v-if="error" tone="error" :message="error">
        <template #action>
          <button type="button" @click="fetchRoomTypes(currentPage)" class="rounded-md px-2 py-1 text-xs font-semibold text-[#991B1B] underline underline-offset-2 hover:bg-white/70 focus-visible:outline-2 focus-visible:outline-[#991B1B]">Retry</button>
        </template>
      </RoomTypeNotice>
      <RoomTypeNotice v-if="successMessage" tone="success" :message="successMessage" />

      <div v-if="loading" class="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        <div
          v-for="n in 3"
          :key="n"
          class="h-72 animate-pulse rounded-2xl border border-[#DCE6DC] bg-white p-4"
        />
      </div>

      <div
        v-else-if="!error && total === 0"
        class="rounded-2xl border border-dashed border-[#DCE6DC] bg-white p-10 text-center shadow-sm"
      >
        <h2 class="text-base font-semibold text-[#0F3D2E]">
          {{ hasFilters ? 'No matching room types found' : 'No room types yet' }}
        </h2>
        <p class="mt-1 text-sm text-[#6B7280]">
          {{
            hasFilters
              ? 'Try changing or clearing your filters.'
              : 'Create your first room category to get started.'
          }}
        </p>
        <button
          
          type="button"
          v-if="hasFilters"
          @click="clearFilters"
          class="mt-4 inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#D1D5DB] bg-white px-4 py-2 text-sm font-semibold text-[#174A3A] transition hover:bg-[#F4F8F1] focus-visible:outline-2 focus-visible:outline-[#174A3A]"
        >
          <X class="h-4 w-4" aria-hidden="true" />Clear filters
        </button>
        <button
          v-else
          type="button"
          @click="goToCreate"
          class="mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#174A3A] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0F3D2E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#174A3A]"
        >
          <span class="inline-flex items-center gap-2"><Plus class="h-4 w-4" aria-hidden="true" />Add Room Type</span>
        </button>
      </div>

      <template v-else-if="roomTypes.length > 0">
        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <div>
              <h2 class="text-base font-semibold text-[#0F3D2E]">Room type catalog</h2>
              <p class="text-xs text-[#6B7280]">
                Guest-facing room categories and their inventory settings.
              </p>
            </div>
            <span class="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#174A3A] ring-1 ring-[#DCE6DC]">{{ total }} types</span>
          </div>

          <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            <article
              v-for="item in roomTypes"
              :key="item.id"
              class="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#DCE6DC] bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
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
                    <h3 class="min-w-0 break-words text-base font-semibold text-[#0F3D2E]">{{ item.name }}</h3>
                    <span class="rounded border border-[#DCE6DC] bg-[#F4F8F1] px-2 py-0.5 font-mono text-[11px] font-medium text-[#174A3A]">
                      {{ item.code }}
                    </span>
                  </div>

                  <p class="mt-1.5 line-clamp-2 text-xs text-[#6B7280]">
                    {{ item.description || 'No description provided.' }}
                  </p>

                  <div class="mt-3">
                    <p class="text-[10px] font-semibold uppercase tracking-wider text-[#6B7280]">
                      Facilities
                    </p>
                    <p class="mt-0.5 break-words text-xs text-[#0F3D2E]">
                      {{ item.facilities.join(' · ') || 'None' }}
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
                    &#36;{{ item.baseRate }}
                    <span class="text-xs font-normal text-[#6B7280]">/ night</span>
                  </span>
                </div>
                <RoomTypeStatusBadge class="mt-2" :status="item.status" />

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

          <div class="rounded-2xl border border-[#DCE6DC] bg-white p-4 shadow-sm sm:p-6">
          <div class="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 class="text-base font-semibold text-[#0F3D2E]">Room type list</h2>
              <p class="text-xs text-[#6B7280]">
                Only room types without assigned rooms or reservations can be deleted.
              </p>
            </div>
            <label class="block text-xs font-medium text-[#174A3A]">
              <span class="mb-1.5 block">Display per page</span>
              <select
                v-model.number="perPage"
                aria-label="Display per page"
                class="h-10 min-w-36 rounded-lg border border-[#D1D5DB] bg-white px-3 text-sm font-normal text-[#0F3D2E] outline-none transition focus:border-[#174A3A] focus:ring-2 focus:ring-[#174A3A]/10"
              >
                <option :value="9">9 per page</option>
                <option :value="18">18 per page</option>
                <option :value="36">36 per page</option>
              </select>
            </label>
          </div>
          <div class="mb-4 rounded-xl border border-[#DCE6DC] bg-[#F4F8F1] p-3 sm:p-4">
            <label for="room-type-search" class="mb-2 block text-sm font-semibold text-[#174A3A] ">
              Search room types
            </label>
            <div class="relative">
              <Search class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" aria-hidden="true" />
              <input
                id="room-type-search"
                v-model="searchQuery"
                type="search"
                placeholder="Search by room type name or code..."
                aria-label="Search room types"
                class="h-11 w-full rounded-lg border border-[#D1D5DB] bg-white pl-9 pr-3 text-sm text-[#0F3D2E] placeholder:text-[#6B7280] outline-none transition focus:border-[#174A3A] focus:ring-2 focus:ring-[#174A3A]/10"
              />
            </div>
          </div>

          <div class="mb-5 rounded-xl border border-[#DCE6DC] bg-[#F4F8F1] p-3 sm:p-4">
            <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div class="flex items-center gap-2 text-sm font-semibold text-[#174A3A]">
                <SlidersHorizontal class="h-4 w-4" aria-hidden="true" />
                <h3>Filter results</h3>
              </div>
              <button
                
                type="button"
                v-if="hasFilters"
          @click="clearFilters"
                class="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-semibold text-[#174A3A] transition hover:bg-white focus-visible:outline-2 focus-visible:outline-[#174A3A] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X class="h-3.5 w-3.5" aria-hidden="true" />Clear Filters
              </button>
            </div>

            <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <label class="block text-xs font-medium text-[#174A3A]">
                <span class="mb-1.5 flex items-center gap-1.5">
                  <CircleDot class="h-3.5 w-3.5 text-[#6B7280]" aria-hidden="true" />Status
                </span>
                <select
                  v-model="selectedStatus"
                  aria-label="Filter by status"
                  class="h-11 w-full rounded-lg border border-[#D1D5DB] bg-white px-3 text-sm font-normal text-[#0F3D2E] outline-none transition focus:border-[#174A3A] focus:ring-2 focus:ring-[#174A3A]/10 "
                >
                  <option value="ALL">All statuses</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </label>

              <label class="block text-xs font-medium text-[#174A3A]">
                <span class="mb-1.5 flex items-center gap-1.5">
                  <Users class="h-3.5 w-3.5 text-[#6B7280]" aria-hidden="true" />Capacity
                </span>
                <input
                  v-model="selectedCapacity"
                  type="number"
                  min="1"
                  max="255"
                  placeholder="Guests"
                  aria-label="Filter by guest capacity"
                  class="h-11 w-full rounded-lg border border-[#D1D5DB] bg-white px-3 text-sm font-normal text-[#0F3D2E] placeholder:text-[#6B7280] outline-none transition focus:border-[#174A3A] focus:ring-2 focus:ring-[#174A3A]/10"
                />
              </label>

              <label class="block text-xs font-medium text-[#174A3A]">
                <span class="mb-1.5 flex items-center gap-1.5">
                  <DollarSign class="h-3.5 w-3.5 text-[#6B7280]" aria-hidden="true" />Minimum nightly rate
                </span>
                <input
                  v-model.number="minRate"
                  type="number"
                  min="0"
                  step="any"
                  placeholder="Minimum rate"
                  class="h-11 w-full rounded-lg border border-[#D1D5DB] bg-white px-3 text-sm font-normal text-[#0F3D2E] placeholder:text-[#6B7280] outline-none transition focus:border-[#174A3A] focus:ring-2 focus:ring-[#174A3A]/10"
                />
              </label>

              <label class="block text-xs font-medium text-[#174A3A]">
                <span class="mb-1.5 flex items-center gap-1.5">
                  <DollarSign class="h-3.5 w-3.5 text-[#6B7280]" aria-hidden="true" />Maximum nightly rate
                </span>
                <input
                  v-model.number="maxRate"
                  type="number"
                  min="0"
                  step="any"
                  placeholder="Maximum rate"
                  class="h-11 w-full rounded-lg border border-[#D1D5DB] bg-white px-3 text-sm font-normal text-[#0F3D2E] placeholder:text-[#6B7280] outline-none transition focus:border-[#174A3A] focus:ring-2 focus:ring-[#174A3A]/10"
                />
              </label>
            </div>
          </div>
          <div v-if="loading" class="py-8 text-center text-sm text-[#6B7280]">
            Loading room types...
          </div>
          <div
            v-else-if="roomTypes.length === 0"
            class="rounded-lg border border-[#DCE6DC] bg-[#F4F8F1] py-8 text-center text-sm text-[#6B7280]"
          >
            No room types found for these filters.
          </div>
          <div v-else class="max-w-full overflow-x-auto overscroll-x-contain">
            <table class="w-full min-w-[900px] border-collapse text-left text-sm">
              <thead>
                <tr class="border-b border-[#DCE6DC] bg-[#F4F8F1] text-[11px] font-semibold uppercase tracking-wide text-[#6B7280]">
                  <th class="rounded-l-lg py-3 pl-4 pr-4">Room type</th>
                  <th class="px-4 py-3">Code</th>
                  <th class="px-4 py-3">Capacity</th>
                  <th class="px-4 py-3">Base rate</th>
                  <th class="px-4 py-3">Rooms</th>
                  <th class="px-4 py-3">Status</th>
                  <th class="px-10 py-3">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#DCE6DC]">
                <tr
                  v-for="item in roomTypes"
                  :key="item.id"
                  class="transition-colors hover:bg-[#F4F8F1]/70"
                >
                  <td class="py-4 pl-4 pr-4 font-semibold text-[#0F3D2E]">{{ item.name }}</td>
                  <td class="px-4 py-3 font-mono text-xs text-[#6B7280]">{{ item.code }}</td>
                  <td class="px-4 py-4 font-medium text-[#174A3A]">{{ item.capacity }} <span class="font-normal text-[#6B7280]">guests</span></td>
                  <td class="px-4 py-4 font-semibold tabular-nums text-[#174A3A]">&#36;{{ item.baseRate }} <span class="font-normal text-[#6B7280]">/ night</span></td>
                  <td class="px-4 py-4 font-medium tabular-nums text-[#174A3A]">{{ item.roomsCount }} <span class="font-normal text-[#6B7280]">rooms</span></td>
                  <td class="px-4 py-3">
                    <RoomTypeStatusBadge :status="item.status" />
                  </td>
                  <td class="py-3 pl-4">
                    <div class="flex items-center gap-1.5">
                    <button
                      type="button"
                      @click="goToDetail(item.id)"
                      :aria-label="`View details for ${item.name}`"
                      title="View details"
                      class="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#174A3A] transition hover:bg-[#F4F8F1] hover:text-[#174A3A] focus-visible:outline-2 focus-visible:outline-[#174A3A]"
                    >
                      <Eye class="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      @click="goToEdit(item.id)"
                      :aria-label="`Edit ${item.name}`"
                      title="Edit"
                      class="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#174A3A] transition hover:bg-[#F4F8F1] hover:text-[#174A3A] focus-visible:outline-2 focus-visible:outline-[#174A3A]"
                    >
                      <Pencil class="h-4 w-4" aria-hidden="true" />
                    </button>
                    <template v-if="canDelete(item)">
                      <button
                        type="button"
                        @click="openDeleteModal(item)"
                        :aria-label="`Delete ${item.name}`"
                        title="Delete"
                        class="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#991B1B] transition hover:bg-[#FEF2F2] hover:text-[#991B1B] focus-visible:outline-2 focus-visible:outline-[#991B1B]"
                      >
                        <Trash2 class="h-4 w-4" aria-hidden="true" />
                      </button>
                    </template>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="mt-4 flex flex-col gap-3 border-t border-[#DCE6DC] pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p class="text-xs text-[#6B7280]">
              Showing {{ rangeStart }}–{{ rangeEnd }} of {{ total }} room types
            </p>
            <div class="flex items-center gap-2">
              <button
                type="button"
                :disabled="loading || currentPage <= 1"
                @click="fetchRoomTypes(currentPage - 1)"
                class="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-xs font-semibold text-[#174A3A] transition hover:bg-[#F4F8F1] disabled:cursor-not-allowed disabled:border-[#DCE6DC] disabled:bg-[#F4F8F1] disabled:text-[#6B7280] disabled:opacity-80"
              >
                <ChevronLeft class="h-4 w-4" aria-hidden="true" />Previous
              </button>
              <span class="min-w-24 text-center text-xs font-medium text-[#174A3A]">
                Page <span class="font-bold text-[#174A3A]">{{ currentPage }}</span> of {{ lastPage }}
              </span>
              <button
                type="button"
                :disabled="loading || currentPage >= lastPage"
                @click="fetchRoomTypes(currentPage + 1)"
                class="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-xs font-semibold text-[#174A3A] transition hover:bg-[#F4F8F1] disabled:cursor-not-allowed disabled:border-[#DCE6DC] disabled:bg-[#F4F8F1] disabled:text-[#6B7280] disabled:opacity-80"
              >
                Next<ChevronRight class="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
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
