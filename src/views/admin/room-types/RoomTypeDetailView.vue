<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { ArrowLeft } from 'lucide-vue-next';
import { roomTypeService } from '../../../services/roomTypeService';
import type { RoomType } from '../../../types/roomType';

const props = defineProps<{ id: string }>();
const router = useRouter();
const roomType = ref<RoomType | null>(null);
const loading = ref<boolean>(false);
const error = ref<string | null>(null);

async function loadRoomType(): Promise<void> {
  loading.value = true;
  error.value = null;
  try {
    roomType.value = await roomTypeService.getById(props.id);
  } catch (err) {
    roomType.value = null;
    error.value = err instanceof Error ? err.message : 'Failed to load room type details.';
  } finally {
    loading.value = false;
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
    <div class="mx-auto max-w-6xl space-y-6">
      <div class="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p class="text-[11px] font-semibold uppercase tracking-wider text-[#174A3A]">
            Property inventory / Room type details
          </p>
          <h1 class="mt-1 text-3xl font-bold tracking-tight text-[#0F3D2E]">
            {{ roomType ? `${roomType.name} details` : 'Room type details' }}
          </h1>
          <p class="mt-1 text-sm text-[#6B7280]">
            Capacity, facilities, pricing, and inventory for this room category.
          </p>
        </div>

        <div class="flex items-center gap-2.5">
          <button
            type="button"
            @click="goBack"
            class="inline-flex items-center gap-2 rounded-lg border border-[#DCE6DC] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#0F3D2E] transition hover:bg-[#EDF3EA]"
          >
            <ArrowLeft class="h-4 w-4" :stroke-width="2" />
            <span>Back</span>
          </button>
          <button
            v-if="roomType"
            type="button"
            @click="goToEdit"
            class="rounded-lg bg-[#174A3A] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0F3D2E]"
          >
            Edit room type
          </button>
        </div>
      </div>

      <div v-if="loading" class="h-64 animate-pulse rounded-xl border border-[#DCE6DC] bg-white p-6" />

      <div v-else-if="error || !roomType" class="rounded-xl border border-[#DCE6DC] bg-white p-8 text-center">
        <p class="text-sm font-medium text-[#991B1B]">{{ error || 'Room type not found.' }}</p>
        <button
          type="button"
          @click="goBack"
          class="mt-4 inline-flex items-center gap-2 rounded-lg border border-[#DCE6DC] bg-white px-4 py-2 text-xs font-semibold text-[#0F3D2E] hover:bg-[#F4F8F1]"
        >
          <ArrowLeft class="h-3.5 w-3.5" :stroke-width="2" />
          <span>Back to room types</span>
        </button>
      </div>

      <template v-else>
        <div class="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div class="order-2 overflow-hidden rounded-xl border border-[#DCE6DC] bg-white lg:order-2 lg:col-span-5">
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
            <div class="p-6">
              <div class="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p class="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">Room type</p>
                  <h2 class="mt-1 text-2xl font-bold text-[#0F3D2E]">{{ roomType.name }}</h2>
                </div>
                <span class="rounded-md border border-[#DCE6DC] bg-[#F4F8F1] px-2.5 py-1 font-mono text-xs font-semibold text-[#174A3A]">
                  {{ roomType.code }}
                </span>
              </div>
              <p class="mt-4 text-sm leading-relaxed text-[#5A7265]">
                {{ roomType.description || 'No description provided.' }}
              </p>
              <div class="mt-5 border-t border-[#EEF3EE] pt-4">
                <h3 class="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">Facilities</h3>
                <div v-if="roomType.facilities.length" class="mt-3 flex flex-wrap gap-2">
                  <span
                    v-for="facility in roomType.facilities"
                    :key="facility"
                    class="rounded-full border border-[#DCE6DC] bg-[#F6F9F4] px-3 py-1 text-xs font-medium text-[#174A3A]"
                  >
                    {{ facility }}
                  </span>
                </div>
                <p v-else class="mt-2 text-sm text-[#6B7280]">No facilities listed.</p>
              </div>
            </div>
          </div>

          <div class="order-1 rounded-xl border border-[#DCE6DC] bg-white p-6 lg:order-1 lg:col-span-7">
            <div class="flex items-start justify-between gap-4">
              <div>
                <h2 class="text-lg font-bold text-[#0F3D2E]">Room type information</h2>
                <p class="mt-1 text-xs text-[#6B7280]">Configuration and current inventory summary.</p>
              </div>
              <span
                class="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium"
                :class="roomType.status === 'Active' ? 'border border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]' : 'bg-[#FFFBEB] text-[#92400E]'"
              >
                {{ roomType.status }}
              </span>
            </div>

            <dl class="mt-5 divide-y divide-[#EEF3EE] text-sm">
              <div class="flex items-center justify-between py-3">
                <dt class="text-[#6B7280]">Room type name</dt>
                <dd class="font-semibold text-[#0F3D2E]">{{ roomType.name }}</dd>
              </div>
              <div class="flex items-center justify-between py-3">
                <dt class="text-[#6B7280]">Room type code</dt>
                <dd class="font-mono font-semibold text-[#0F3D2E]">{{ roomType.code }}</dd>
              </div>
              <div class="flex items-center justify-between py-3">
                <dt class="text-[#6B7280]">Guest capacity</dt>
                <dd class="font-semibold text-[#0F3D2E]">{{ roomType.capacity }} guests</dd>
              </div>
              <div class="flex items-center justify-between py-3">
                <dt class="text-[#6B7280]">Base nightly rate</dt>
                <dd class="font-semibold text-[#0F3D2E]">${{ roomType.baseRate }} / night</dd>
              </div>
              <div class="flex items-center justify-between py-3">
                <dt class="text-[#6B7280]">Assigned rooms</dt>
                <dd class="font-semibold text-[#0F3D2E]">{{ roomType.roomsCount }} rooms</dd>
              </div>
              <div class="flex items-center justify-between py-3">
                <dt class="text-[#6B7280]">Reservations</dt>
                <dd class="font-semibold text-[#0F3D2E]">{{ roomType.reservationsCount }} reservations</dd>
              </div>
            </dl>

            <div class="mt-5 rounded-lg bg-[#F4F8F1] p-4">
              <p class="text-xs font-semibold text-[#174A3A]">Inventory overview</p>
              <p class="mt-1 text-xs leading-relaxed text-[#6B7280]">
                This category is assigned to {{ roomType.roomsCount }} rooms and has {{ roomType.reservationsCount }} reservations.
              </p>
            </div>
          </div>
        </div>
      </template>
    </div>
  </section>
</template>
