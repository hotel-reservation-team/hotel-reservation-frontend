<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { ArrowLeft, CircleX, Pencil } from 'lucide-vue-next';
import {
  roomTypeService,
  RoomTypeRequestError,
} from '../../../services/roomTypeService';
import type { RoomType } from '../../../types/roomType';
import RoomTypePageHeader from '../../../components/admin/room-types/RoomTypePageHeader.vue';
import RoomTypeStatusBadge from '../../../components/admin/room-types/RoomTypeStatusBadge.vue';
import RoomTypeNotice from '../../../components/admin/room-types/RoomTypeNotice.vue';

const props = defineProps<{ id: string }>();
const router = useRouter();
const roomType = ref<RoomType | null>(null);
const loading = ref<boolean>(false);
const error = ref<string | null>(null);
const notFound = ref<boolean>(false);
let latestRequest = 0;

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function relatedRoomLabel(room: unknown, index: number): string {
  if (typeof room === 'string' || typeof room === 'number') {
    return 'Room ' + String(room);
  }

  const record = asRecord(room);
  for (const key of ['room_number', 'room_no', 'number', 'name', 'code', 'id']) {
    const value = record[key];
    if (typeof value === 'string' || typeof value === 'number') {
      return 'Room ' + String(value);
    }
  }

  return 'Related room ' + String(index + 1);
}

function relatedRoomStatus(room: unknown): string {
  const status = asRecord(room).status;
  return typeof status === 'string' ? status : '';
}

async function loadRoomType(): Promise<void> {
  const requestId = ++latestRequest;
  loading.value = true;
  error.value = null;
  notFound.value = false;

  try {
    const loadedRoomType = await roomTypeService.getById(props.id);
    if (requestId === latestRequest) roomType.value = loadedRoomType;
  } catch (err) {
    if (requestId !== latestRequest) return;
    roomType.value = null;
    if (err instanceof RoomTypeRequestError && err.status === 404) {
      notFound.value = true;
    } else {
      error.value = err instanceof Error ? err.message : 'Failed to load room type details.';
    }
  } finally {
    if (requestId === latestRequest) loading.value = false;
  }
}

onMounted(loadRoomType);
watch(() => props.id, loadRoomType);

function goBack(): void {
  if (window.history.length > 1) {
    router.back();
  } else {
    router.push('/admin/room-types');
  }
}

function goToEdit(): void {
  if (!roomType.value) return;
  router.push({ name: 'room-type-edit', params: { id: roomType.value.id } });
}
</script>

<template>
  <section class="min-h-screen bg-[#F4F8F1] text-[#0F3D2E]">
    <div class="mx-auto min-w-0 max-w-7xl space-y-6">
      <RoomTypePageHeader
        :title="roomType ? `${roomType.name} details` : 'Room Type Details'"
        description="Capacity, facilities, pricing, and inventory for this room category."
      >
        <template #actions>
          <button
            type="button"
            @click="goBack"
            class="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#174A3A] shadow-sm transition hover:bg-[#F4F8F1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#174A3A]"
          >
            <ArrowLeft class="h-4 w-4" aria-hidden="true" />
            <span>Back to Room Types</span>
          </button>
          <button
            v-if="roomType"
            type="button"
            @click="goToEdit"
            class="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#174A3A] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0F3D2E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#174A3A]"
          >
            <Pencil class="h-4 w-4" aria-hidden="true" />Edit Room Type
          </button>
        </template>
      </RoomTypePageHeader>

      <div v-if="loading" class="grid grid-cols-1 gap-5 lg:grid-cols-12" aria-label="Loading room type details">
        <div class="h-80 animate-pulse rounded-2xl border border-[#DCE6DC] bg-white lg:col-span-5" />
        <div class="h-[30rem] animate-pulse rounded-2xl border border-[#DCE6DC] bg-white lg:col-span-7" />
      </div>

      <div
        v-else-if="notFound"
        class="rounded-2xl border border-[#DCE6DC] bg-white p-8 text-center shadow-sm"
      >
        <CircleX class="mx-auto h-8 w-8 text-[#6B7280]" aria-hidden="true" />
        <h2 class="mt-3 text-base font-semibold text-[#0F3D2E]">Room type not found</h2>
        <p class="mt-1 text-sm text-[#6B7280]">This room type may have been removed or is no longer available.</p>
        <button
          type="button"
          @click="goBack"
          class="mt-4 inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#D1D5DB] bg-white px-4 py-2 text-sm font-semibold text-[#174A3A] transition hover:bg-[#F4F8F1] focus-visible:outline-2 focus-visible:outline-[#174A3A]"
        >
          <ArrowLeft class="h-3.5 w-3.5" :stroke-width="2" />
          <span>Back to Room Types</span>
        </button>
      </div>

      <RoomTypeNotice v-else-if="error" tone="error" :message="error">
        <template #action>
          <button type="button" @click="loadRoomType" class="rounded-md px-2 py-1 text-xs font-semibold text-[#991B1B] underline underline-offset-2 hover:bg-white/70 focus-visible:outline-2 focus-visible:outline-[#991B1B]">Retry</button>
        </template>
      </RoomTypeNotice>

      <template v-else-if="roomType">
        <div class="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div class="order-2 overflow-hidden rounded-2xl border border-[#DCE6DC] bg-white shadow-sm lg:order-2 lg:col-span-5">
            <div class="h-64 bg-[#F4F8F1] sm:h-80">
              <img
                v-if="roomType.imageUrl"
                :src="roomType.imageUrl"
                :alt="roomType.name"
                class="h-full w-full object-cover"
              />
              <div v-else class="flex h-full items-center justify-center text-sm text-[#6B7280]">
                No image provided
              </div>
            </div>
            <div class="min-w-0 p-4 sm:p-6">
              <div class="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p class="text-xs font-semibold uppercase tracking-[0.12em] text-[#6B7280]">Room type</p>
                  <h2 class="mt-1 text-2xl font-bold tracking-tight text-[#0F3D2E]">{{ roomType.name }}</h2>
                </div>
                <span class="rounded-lg border border-[#D1D5DB] bg-[#F4F8F1] px-2.5 py-1.5 font-mono text-xs font-semibold text-[#174A3A]">
                  {{ roomType.code }}
                </span>
              </div>
              <p class="mt-4 text-sm leading-relaxed text-[#6B7280]">
                {{ roomType.description || 'No description provided.' }}
              </p>
              <div class="mt-5 border-t border-[#DCE6DC] pt-4">
                <h3 class="text-xs font-semibold uppercase tracking-[0.12em] text-[#6B7280]">Facilities</h3>
                <div v-if="roomType.facilities.length" class="mt-3 flex flex-wrap gap-2">
                  <span
                    v-for="facility in roomType.facilities"
                    :key="facility"
                    class="rounded-full border border-[#DCE6DC] bg-[#F4F8F1] px-3 py-1.5 text-xs font-medium text-[#174A3A]"
                  >
                    {{ facility }}
                  </span>
                </div>
                <p v-else class="mt-2 text-sm text-[#6B7280]">No facilities listed.</p>
              </div>
            </div>
          </div>

          <div class="order-1 rounded-2xl border border-[#DCE6DC] bg-white p-4 shadow-sm sm:p-6 lg:order-1 lg:col-span-7">
            <div class="flex items-start justify-between gap-4">
              <div>
                <h2 class="text-lg font-bold text-[#0F3D2E]">Room type information</h2>
                <p class="mt-1 text-xs text-[#6B7280]">Configuration and current inventory summary.</p>
              </div>
              <RoomTypeStatusBadge :status="roomType.status" />
            </div>

            <dl class="mt-5 divide-y divide-[#DCE6DC] text-sm">
              <div class="flex flex-wrap items-center justify-between gap-2 py-3">
                <dt class="text-[#6B7280]">Room type name</dt>
                <dd class="font-semibold text-[#0F3D2E]">{{ roomType.name }}</dd>
              </div>
              <div class="flex flex-wrap items-center justify-between gap-2 py-3">
                <dt class="text-[#6B7280]">Room type code</dt>
                <dd class="font-mono font-semibold text-[#0F3D2E]">{{ roomType.code }}</dd>
              </div>
              <div class="flex flex-wrap items-center justify-between gap-2 py-3">
                <dt class="text-[#6B7280]">Guest capacity</dt>
                <dd class="font-semibold text-[#0F3D2E]">{{ roomType.capacity }} guests</dd>
              </div>
              <div class="flex flex-wrap items-center justify-between gap-2 py-3">
                <dt class="text-[#6B7280]">Base nightly rate</dt>
                <dd class="font-semibold tabular-nums text-[#0F3D2E]">&#36;{{ roomType.baseRate }} / night</dd>
              </div>
              <div class="flex flex-wrap items-center justify-between gap-2 py-3">
                <dt class="text-[#6B7280]">Assigned rooms</dt>
                <dd class="font-semibold text-[#0F3D2E]">{{ roomType.roomsCount }} rooms</dd>
              </div>
            </dl>

            <div class="mt-5 rounded-xl border border-[#DCE6DC] bg-[#F4F8F1] p-4">
              <p class="text-xs font-semibold text-[#174A3A]">Inventory overview</p>
              <p class="mt-1 text-xs leading-relaxed text-[#6B7280]">
                This category is assigned to {{ roomType.roomsCount }} rooms.
              </p>
            </div>

            <div
              v-if="roomType.rooms !== undefined"
              class="mt-5 border-t border-[#DCE6DC] pt-4"
            >
                <h3 class="text-xs font-semibold uppercase tracking-[0.12em] text-[#6B7280]">
                Related rooms
              </h3>
              <div v-if="roomType.rooms.length" class="mt-3 space-y-2">
                <div
                  v-for="(room, index) in roomType.rooms"
                  :key="index"
                  class="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#D1D5DB] bg-[#F4F8F1] px-3 py-2"
                >
                  <span class="text-sm font-medium text-[#174A3A]">
                    {{ relatedRoomLabel(room, index) }}
                  </span>
                  <span v-if="relatedRoomStatus(room)" class="text-xs text-[#6B7280]">
                    {{ relatedRoomStatus(room) }}
                  </span>
                </div>
              </div>
              <p v-else class="mt-2 text-sm text-[#6B7280]">No related rooms.</p>
            </div>
          </div>
        </div>
      </template>
    </div>
  </section>
</template>
