<!-- src/views/rooms/RoomDetailView.vue -->
<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { ArrowLeft, Check, LogOut, Wrench } from 'lucide-vue-next';
import { roomService } from '../../../services/roomService';
import type { Room, RoomStatus } from '../../../types/room';

const props = defineProps<{
  id: string;
}>();

const router = useRouter();

const room = ref<Room | null>(null);
const loading = ref<boolean>(false);
const error = ref<string | null>(null);

async function loadRoom(): Promise<void> {
  loading.value = true;
  error.value = null;
  try {
    room.value = await roomService.getById(props.id);
    if (!room.value) {
      error.value = 'Room record was not found.';
    }
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to load room details.';
  } finally {
    loading.value = false;
  }
}

onMounted(loadRoom);
watch(() => props.id, loadRoom);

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

function goBack(): void {
  if(window.history.length >1){
    router.back();
  }else{
    router.push('/admin/rooms')
  }
}
function goToEdit(): void {
  if (!room.value) return;
  router.push({ name: 'room-edit', params: { id: room.value.id } });
}
</script>

<template>
  <section class="bg-transparent text-[#0F3D2E]">
    <div class="mx-auto min-w-0 max-w-7xl space-y-6">
      <!-- Header -->
      <div class="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p class="text-[11px] font-bold uppercase tracking-wider text-[#174A3A]">
            Property inventory / Room details
          </p>
          <h1 class="mt-1 text-3xl font-bold tracking-tight text-[#0F3D2E]">
            {{ room ? `Room ${room.roomNumber} details` : 'Room details' }}
          </h1>
          <p class="mt-1 text-sm text-[#6B7280]">
            Usage, availability, and housekeeping information for this individual room.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            @click="goBack"
            class="inline-flex items-center gap-2 rounded-lg border border-[#DCE6DC] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#0F3D2E] transition hover:bg-[#F4F8F1]"
          >
            <ArrowLeft class="h-4 w-4" :stroke-width="2" />
            <span>Back</span>
          </button>

          <button
            v-if="room"
            type="button"
            @click="goToEdit"
            class="rounded-lg bg-[#174A3A] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0F3D2E]"
          >
            Edit room
          </button>
        </div>
      </div>

      <!-- Loading State -->
      <div
        v-if="loading"
        class="h-64 animate-pulse rounded-xl border border-[#DCE6DC] bg-white p-6"
      />

      <!-- Error State -->
      <div
        v-else-if="error || !room"
        class="rounded-xl border border-[#DCE6DC] bg-white p-8 text-center"
      >
        <p class="text-sm font-medium text-[#991B1B]">{{ error || 'Room not found.' }}</p>
        <button
          type="button"
          @click="goBack"
          class="mt-4 inline-flex items-center gap-2 rounded-lg border border-[#DCE6DC] bg-white px-4 py-2 text-xs font-semibold text-[#0F3D2E] hover:bg-[#F4F8F1]"
        >
          <ArrowLeft class="h-3.5 w-3.5" :stroke-width="2" />
          <span>Back to rooms</span>
        </button>
      </div>

      <template v-else>
        <!-- Top Split: Room Info + Current Availability -->
        <div class="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div class="rounded-xl border border-[#DCE6DC] bg-white p-4 sm:p-6 lg:col-span-8">
            <p class="text-[11px] font-bold uppercase tracking-wider text-[#174A3A]">
              Property inventory / {{ room.roomTypeCode }}
            </p>
            <h2 class="mt-1 text-xl font-bold text-[#0F3D2E]">
              Room {{ room.roomNumber }}
            </h2>

            <dl class="mt-5 divide-y divide-[#EEF3EE] text-sm">
              <div class="flex items-center justify-between py-3">
                <dt class="text-[#6B7280]">Room number</dt>
                <dd class="font-semibold text-[#0F3D2E]">{{ room.roomNumber }}</dd>
              </div>
              <div class="flex items-center justify-between py-3">
                <dt class="text-[#6B7280]">Room type</dt>
                <dd class="font-semibold text-[#0F3D2E]">{{ room.roomTypeName }}</dd>
              </div>
              <div class="flex items-center justify-between py-3">
                <dt class="text-[#6B7280]">Floor</dt>
                <dd class="font-semibold text-[#0F3D2E]">Level {{ room.floor }}</dd>
              </div>
              <div class="flex items-center justify-between py-3">
                <dt class="text-[#6B7280]">Capacity</dt>
                <dd class="font-semibold text-[#0F3D2E]">{{ room.capacity }} guests</dd>
              </div>
              <div class="flex items-center justify-between py-3">
                <dt class="text-[#6B7280]">Room status</dt>
                <dd>
                  <span
                    class="inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium"
                    :class="statusPillClass(room.roomStatus)"
                  >
                    {{ room.roomStatus }}
                  </span>
                </dd>
              </div>
              <div class="flex items-center justify-between py-3">
                <dt class="text-[#6B7280]">Housekeeping</dt>
                <dd>
                  <span class="inline-flex items-center rounded-md bg-[#E9F6EC] px-2.5 py-0.5 text-xs font-medium text-[#1D6B3B]">
                    {{ room.housekeepingStatus }}
                  </span>
                </dd>
              </div>
              <div class="flex items-center justify-between gap-6 pt-3">
                <dt class="shrink-0 text-[#6B7280]">Room description</dt>
                <dd class="min-w-0 break-words text-right font-medium text-[#0F3D2E]">{{ room.description }}</dd>
              </div>
            </dl>
          </div>

          <div class="rounded-xl border border-[#DCE6DC] bg-white p-4 sm:p-6 lg:col-span-4">
            <h2 class="text-lg font-bold text-[#0F3D2E]">Current availability</h2>

            <dl class="mt-4 divide-y divide-[#EEF3EE] text-sm">
              <div class="flex items-center justify-between py-3">
                <dt class="text-[#6B7280]">Guest in house</dt>
                <dd class="font-semibold text-[#0F3D2E]">{{ room.guestInHouse }}</dd>
              </div>
              <div class="flex items-center justify-between py-3">
                <dt class="text-[#6B7280]">Future assigned stays</dt>
                <dd class="font-semibold text-[#0F3D2E]">{{ room.futureAssignedStays }}</dd>
              </div>
              <div class="flex items-center justify-between py-3">
                <dt class="text-[#6B7280]">Maintenance hold</dt>
                <dd class="font-semibold text-[#0F3D2E]">{{ room.maintenanceHold }}</dd>
              </div>
            </dl>

            <div class="mt-4">
              <button
                type="button"
                @click="goBack"
                class="rounded-lg border border-[#DCE6DC] bg-white px-4 py-2 text-xs font-semibold text-[#0F3D2E] transition hover:bg-[#F4F8F1]"
              >
                Back to rooms
              </button>
            </div>
          </div>
        </div>

        <!-- Room History Card -->
        <div class="rounded-xl border border-[#DCE6DC] bg-white p-4 sm:p-6">
          <h2 class="text-lg font-bold text-[#0F3D2E]">Room history</h2>

          <div class="mt-4 divide-y divide-[#EEF3EE]">
            <div
              v-for="item in room.history"
              :key="item.id"
              class="flex flex-wrap items-center justify-between gap-3 py-3.5"
            >
              <div class="flex min-w-0 items-center gap-3.5">
                <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E5ECE5] bg-[#F6F9F4] text-[#174A3A]">
                  <Check v-if="item.eventType === 'check'" class="h-4 w-4" />
                  <LogOut v-else-if="item.eventType === 'checkout'" class="h-4 w-4" />
                  <Wrench v-else class="h-4 w-4" />
                </span>
                <div>
                  <p class="text-sm font-semibold text-[#0F3D2E]">{{ item.title }}</p>
                  <p class="text-xs text-[#6B7280]">{{ item.timestamp }}</p>
                </div>
              </div>

              <span class="rounded-md bg-[#E9F6EC] px-2.5 py-0.5 text-xs font-medium text-[#1D6B3B]">
                {{ item.badgeText }}
              </span>
            </div>
          </div>
        </div>
      </template>
    </div>
  </section>
</template>