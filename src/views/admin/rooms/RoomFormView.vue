<!-- src/views/rooms/RoomFormView.vue -->
<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { ArrowLeft, ChevronDown } from 'lucide-vue-next';
import {
  CAPACITY_OPTIONS,
  FLOOR_OPTIONS,
  roomService,
} from '../../../services/roomService';
import { roomTypeService } from '../../../services/roomTypeService';
import type {
  HousekeepingStatus,
  RoomPayload,
  RoomStatus,
} from '../../../types/room';
import type { RoomType } from '../../../types/roomType';

const props = defineProps<{
  id?: string;
}>();

const router = useRouter();

const isEditMode = computed<boolean>(() => Boolean(props.id));
const loadingInitial = ref<boolean>(false);
const submitting = ref<boolean>(false);
const loadingRoomTypes = ref<boolean>(false);
const roomTypes = ref<RoomType[]>([]);
const roomTypeOptions = computed(() =>
  roomTypes.value.map((type) => ({
    id: type.id,
    name: type.name,
    code: type.code,
    defaultCapacity: type.capacity,
  }))
);
const error = ref<string | null>(null);

const form = ref<{
  roomNumber: string;
  roomTypeId: string;
  floor: number;
  capacity: number;
  roomStatus: RoomStatus;
  housekeepingStatus: HousekeepingStatus;
  description: string;
}>({
  roomNumber: '',
  roomTypeId: '',
  floor: 2,
  capacity: CAPACITY_OPTIONS[0],
  roomStatus: 'Available',
  housekeepingStatus: 'Ready',
  description: '',
});

async function loadRoomTypes(): Promise<void> {
  loadingRoomTypes.value = true;
  try {
    roomTypes.value = await roomTypeService.getAll({ status: 'active' });
    if (!roomTypes.value.length) {
      error.value = 'Create an active room type before adding a room.';
      return;
    }
    if (!roomTypes.value.some((type) => type.id === form.value.roomTypeId)) {
      form.value.roomTypeId = roomTypes.value[0].id;
      form.value.capacity = roomTypes.value[0].capacity;
    }
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to load room types.';
  } finally {
    loadingRoomTypes.value = false;
  }
}

async function loadExistingRoom(): Promise<void> {
  if (!props.id) return;
  loadingInitial.value = true;
  error.value = null;
  try {
    const existing = await roomService.getById(props.id);
    if (!existing) {
      error.value = 'Room not found.';
      return;
    }
    form.value = {
      roomNumber: existing.roomNumber,
      roomTypeId: existing.roomTypeId,
      floor: existing.floor,
      capacity: existing.capacity,
      roomStatus: existing.roomStatus,
      housekeepingStatus: existing.housekeepingStatus,
      description: existing.description,
    };
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to load room.';
  } finally {
    loadingInitial.value = false;
  }
}

onMounted(async () => {
  await loadRoomTypes();
  await loadExistingRoom();
});
watch(() => props.id, loadExistingRoom);

function handleRoomTypeChange(newTypeId: string): void {
  const matched = roomTypeOptions.value.find((t) => t.id === newTypeId);
  if (matched && !isEditMode.value) {
    form.value.capacity = matched.defaultCapacity;
  }
}

async function handleSubmit(): Promise<void> {
  if (!form.value.roomNumber.trim()) {
    error.value = 'Room number is required.';
    return;
  }

  const selectedType = roomTypeOptions.value.find((type) => type.id === form.value.roomTypeId);
  if (!selectedType) {
    error.value = 'Select an active room type before adding a room.';
    return;
  }

  submitting.value = true;
  error.value = null;

  const payload: RoomPayload = {
    roomNumber: form.value.roomNumber.trim(),
    roomTypeId: selectedType.id,
    roomTypeName: selectedType.name,
    roomTypeCode: selectedType.code,
    floor: Number(form.value.floor),
    capacity: Number(form.value.capacity),
    roomStatus: form.value.roomStatus,
    housekeepingStatus: form.value.housekeepingStatus,
    description: form.value.description.trim(),
  };

  try {
    if (isEditMode.value && props.id) {
      await roomService.update(props.id, payload);
    } else {
      await roomService.create(payload);
    }
    await router.push({
      name: 'rooms',
      ...(isEditMode.value ? {} : { query: { created: '1' } }),
    });
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to save room.';
  } finally {
    submitting.value = false;
  }
}

function goBack(): void {
  if(window.history.length >1){
    router.back();
  }else{
    router.push('/admin/rooms')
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
            Property inventory / Room record
          </p>
          <h1 class="mt-1 text-3xl font-bold tracking-tight text-[#0F3D2E]">
            {{ isEditMode ? 'Edit room' : 'Add room' }}
          </h1>
          <p class="mt-1 text-sm text-[#6B7280]">
            {{
              isEditMode
                ? 'Update the room record and its inventory or housekeeping status.'
                : 'Add a room to the property inventory and set its initial status.'
            }}
          </p>
        </div>

        <button
          type="button"
          @click="goBack"
          class="inline-flex items-center gap-2 rounded-lg border border-[#DCE6DC] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#0F3D2E] transition hover:bg-[#F4F8F1]"
        >
          <ArrowLeft class="h-4 w-4" :stroke-width="2" />
          <span>Back</span>
        </button>
      </div>

      <!-- Error Banner -->
      <div
        v-if="error"
        class="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]"
      >
        {{ error }}
      </div>

      <!-- Loading -->
      <div
        v-if="loadingInitial"
        class="h-80 animate-pulse rounded-xl border border-[#DCE6DC] bg-white p-6"
      />

      <!-- Two-Column Form + Guide -->
      <div v-else class="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <form
          @submit.prevent="handleSubmit"
          class="space-y-4 rounded-xl border border-[#DCE6DC] bg-white p-6 lg:col-span-8"
        >
          <h2 class="text-lg font-bold text-[#0F3D2E]">Room details</h2>

          <div>
            <label class="block text-xs font-semibold text-[#0F3D2E]">
              Room number
            </label>
            <input
              v-model="form.roomNumber"
              type="text"
              required
              placeholder="408"
              class="mt-1.5 w-full rounded-lg border border-[#DCE6DC] bg-white px-3.5 py-2.5 text-sm text-[#0F3D2E] focus:border-[#174A3A] focus:outline-none"
            />
          </div>

          <div>
            <label class="block text-xs font-semibold text-[#0F3D2E]">
              Room type
            </label>
            <div class="relative mt-1.5">
              <select
                v-model="form.roomTypeId"
                @change="handleRoomTypeChange(form.roomTypeId)"
                :disabled="loadingRoomTypes || roomTypeOptions.length === 0"
                class="w-full appearance-none rounded-lg border border-[#DCE6DC] bg-white px-3.5 py-2.5 pr-9 text-sm text-[#0F3D2E] focus:border-[#174A3A] focus:outline-none"
              >
                <option
                  v-for="rt in roomTypeOptions"
                  :key="rt.id"
                  :value="rt.id"
                >
                  {{ rt.name }}
                </option>
              </select>
              <ChevronDown
                class="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#6B7280]"
              />
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-[#0F3D2E]">
              Floor
            </label>
            <div class="relative mt-1.5">
              <select
                v-model.number="form.floor"
                class="w-full appearance-none rounded-lg border border-[#DCE6DC] bg-white px-3.5 py-2.5 pr-9 text-sm text-[#0F3D2E] focus:border-[#174A3A] focus:outline-none"
              >
                <option
                  v-for="fl in FLOOR_OPTIONS"
                  :key="fl"
                  :value="fl"
                >
                  Level {{ fl }}
                </option>
              </select>
              <ChevronDown
                class="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#6B7280]"
              />
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-[#0F3D2E]">
              Capacity
            </label>
            <div class="relative mt-1.5">
              <select
                v-model.number="form.capacity"
                class="w-full appearance-none rounded-lg border border-[#DCE6DC] bg-white px-3.5 py-2.5 pr-9 text-sm text-[#0F3D2E] focus:border-[#174A3A] focus:outline-none"
              >
                <option
                  v-for="cap in CAPACITY_OPTIONS"
                  :key="cap"
                  :value="cap"
                >
                  {{ cap }} guests
                </option>
              </select>
              <ChevronDown
                class="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#6B7280]"
              />
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-[#0F3D2E]">
              Room status
            </label>
            <div class="relative mt-1.5">
              <select
                v-model="form.roomStatus"
                class="w-full appearance-none rounded-lg border border-[#DCE6DC] bg-white px-3.5 py-2.5 pr-9 text-sm text-[#0F3D2E] focus:border-[#174A3A] focus:outline-none"
              >
                <option value="Available">Available</option>
                <option value="Occupied">Occupied</option>
                <option value="Maintenance">Maintenance</option>
              </select>
              <ChevronDown
                class="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#6B7280]"
              />
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-[#0F3D2E]">
              Housekeeping
            </label>
            <div class="relative mt-1.5">
              <select
                v-model="form.housekeepingStatus"
                class="w-full appearance-none rounded-lg border border-[#DCE6DC] bg-white px-3.5 py-2.5 pr-9 text-sm text-[#0F3D2E] focus:border-[#174A3A] focus:outline-none"
              >
                <option value="Ready">Ready</option>
                <option value="Dirty">Dirty</option>
                <option value="Cleaning">Cleaning</option>
              </select>
              <ChevronDown
                class="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#6B7280]"
              />
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-[#0F3D2E]">
              Room description
            </label>
            <input
              v-model="form.description"
              type="text"
              placeholder="River-view suite with a lounge and a balcony."
              class="mt-1.5 w-full rounded-lg border border-[#DCE6DC] bg-white px-3.5 py-2.5 text-sm text-[#0F3D2E] focus:border-[#174A3A] focus:outline-none"
            />
          </div>

          <div class="flex items-center justify-end gap-3 border-t border-[#EEF3EE] pt-4">
            <button
              type="button"
              :disabled="submitting"
              @click="goBack"
              class="rounded-lg border border-[#DCE6DC] bg-white px-4 py-2 text-xs font-semibold text-[#0F3D2E] transition hover:bg-[#F4F8F1] disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              :disabled="submitting || loadingRoomTypes || roomTypeOptions.length === 0"
              class="rounded-lg bg-[#174A3A] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0F3D2E] disabled:opacity-50"
            >
              {{
                submitting
                  ? 'Saving...'
                  : isEditMode
                    ? 'Save changes'
                    : 'Add room'
              }}
            </button>
          </div>
        </form>

        <!-- Right Card: Room Status Guide -->
        <aside class="self-start rounded-xl border border-[#DCE6DC] bg-white p-6 lg:col-span-4">
          <h2 class="text-lg font-bold text-[#0F3D2E]">Room status guide</h2>

          <dl class="mt-4 space-y-3.5 text-xs">
            <div class="flex items-center justify-between gap-3">
              <dt class="text-[#6B7280]">Available</dt>
              <dd class="font-semibold text-[#0F3D2E]">Sellable</dd>
            </div>
            <div class="flex items-center justify-between gap-3">
              <dt class="text-[#6B7280]">Occupied</dt>
              <dd class="font-semibold text-[#0F3D2E]">Guest in house</dd>
            </div>
            <div class="flex items-center justify-between gap-3">
              <dt class="text-[#6B7280]">Maintenance</dt>
              <dd class="font-semibold text-[#0F3D2E]">Not sellable</dd>
            </div>
            <div class="flex items-center justify-between gap-3">
              <dt class="text-[#6B7280]">Housekeeping</dt>
              <dd class="font-semibold text-[#0F3D2E]">Tracked separately</dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  </section>
</template>