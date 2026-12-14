<!-- src/views/room-types/RoomTypeFormView.vue -->
<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ArrowLeft } from 'lucide-vue-next';
import { roomTypeService } from '../../../services/roomTypeService';
import type { RoomTypePayload, RoomTypeStatus } from '../../../types/roomType';

const route = useRoute();
const router = useRouter();

const roomTypeId = computed<string | undefined>(() =>
  typeof route.params.id === 'string' ? route.params.id : undefined
);
const isEditMode = computed<boolean>(() => Boolean(roomTypeId.value));

const loading = ref<boolean>(false);
const submitting = ref<boolean>(false);
const error = ref<string | null>(null);
const fileInputRef = ref<HTMLInputElement | null>(null);
const imageError = ref<string | null>(null);

const form = reactive({
  name: '',
  code: '',
  capacity: 2,
  baseRate: 95,
  description: '',
  facilitiesText: '',
  status: 'Draft' as RoomTypeStatus,
  imageUrl: '',
});

const capacityOptions = [1, 2, 3, 4, 5, 6];

onMounted(async () => {
  if (!roomTypeId.value) return;
  loading.value = true;
  error.value = null;
  try {
    const data = await roomTypeService.getById(roomTypeId.value);
    form.name = data.name;
    form.code = data.code;
    form.capacity = data.capacity;
    form.baseRate = data.baseRate;
    form.description = data.description;
    form.facilitiesText = data.facilities.join(', ');
    form.status = data.status;
    form.imageUrl = data.imageUrl;
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to load room type.';
  } finally {
    loading.value = false;
  }
});

function triggerFilePicker(): void {
  imageError.value = null;
  fileInputRef.value?.click();
}

function handleFileChange(event: Event): void {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;

  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  const maxBytes = 10 * 1024 * 1024; // 10 MB

  if (!allowedTypes.includes(file.type)) {
    imageError.value = 'Please select a JPG, PNG, or WebP image.';
    input.value = '';
    return;
  }

  if (file.size > maxBytes) {
    imageError.value = 'Image size must be 10 MB or less.';
    input.value = '';
    return;
  }

  // Preview locally for now; if backend expects multipart/form-data or an upload endpoint,
  // coordinate with your backend dev on whether imageUrl is a URL string or uploaded asset URL.
  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result === 'string') {
      form.imageUrl = reader.result;
    }
  };
  reader.readAsDataURL(file);
}

async function handleSubmit(): Promise<void> {
  submitting.value = true;
  error.value = null;

  const payload: RoomTypePayload = {
    name: form.name.trim(),
    code: form.code.trim().toUpperCase(),
    capacity: Number(form.capacity),
    baseRate: Number(form.baseRate),
    description: form.description.trim(),
    facilities: form.facilitiesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    status: form.status,
    imageUrl: form.imageUrl.trim(),
  };

  try {
    if (isEditMode.value && roomTypeId.value) {
      await roomTypeService.update(roomTypeId.value, payload);
    } else {
      await roomTypeService.create(payload);
    }
    await router.push({ name: 'room-types' });
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to save room type.';
  } finally {
    submitting.value = false;
  }
}

function goBack(): void {
  if (window.history.length > 1) {
    router.back();
  } else {
    router.push('/admin/room-types');
  }
}
</script>

<template>
  <section class="min-h-screen bg-[#F6F9F4]text-[#123524]">
    <div class="mx-auto max-w-6xl space-y-6">
      <!-- Header + Back button -->
      <div class="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p class="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#4E6E5D]">
            PROPERTY INVENTORY / ROOM TYPE
          </p>
          <h1 class="mt-1 text-3xl font-bold tracking-tight text-[#123524]">
            {{ isEditMode ? 'Edit room type' : 'Add room type' }}
          </h1>
          <p class="mt-1 text-sm text-[#5A7265]">
            {{
              isEditMode
                ? "Update the room category's description, capacity, media, and facilities."
                : 'Define a category that can be assigned to rooms in this property.'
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

      <!-- Error alert -->
      <div
        v-if="error"
        class="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]"
      >
        {{ error }}
      </div>

      <!-- Loading skeleton -->
      <div
        v-if="loading"
        class="grid grid-cols-1 gap-6 lg:grid-cols-12"
      >
        <div class="h-[520px] animate-pulse rounded-2xl border border-[#DCE6DC] bg-white lg:col-span-8" />
        <div class="h-[320px] animate-pulse rounded-2xl border border-[#DCE6DC] bg-white lg:col-span-4" />
      </div>

      <!-- Main two-column form -->
      <form
        v-else
        @submit.prevent="handleSubmit"
        class="grid grid-cols-1 items-start gap-6 lg:grid-cols-12"
      >
        <!-- Left card: Room type details -->
        <div class="rounded-2xl border border-[#DCE6DC] bg-white p-6 shadow-2xs lg:col-span-8">
          <h2 class="text-base font-semibold text-[#123524]">Room type details</h2>

          <div class="mt-5 space-y-4 text-sm">
            <div>
              <label class="block text-xs font-medium text-[#123524]">
                Room type name
              </label>
              <input
                v-model="form.name"
                type="text"
                required
                placeholder="Garden Studio"
                class="mt-1.5 w-full rounded-lg border border-[#DCE6DC] bg-white px-3.5 py-2.5 text-sm text-[#123524] placeholder-[#8A9E93] focus:border-[#1B4332] focus:outline-none"
              />
            </div>

            <div>
              <label class="block text-xs font-medium text-[#123524]">
                Room type code
              </label>
              <input
                v-model="form.code"
                type="text"
                required
                maxlength="6"
                placeholder="GST"
                class="mt-1.5 w-full rounded-lg border border-[#DCE6DC] bg-white px-3.5 py-2.5 text-sm uppercase text-[#123524] placeholder-[#8A9E93] focus:border-[#1B4332] focus:outline-none"
              />
            </div>

            <div>
              <label class="block text-xs font-medium text-[#123524]">
                Capacity
              </label>
              <select
                v-model.number="form.capacity"
                class="mt-1.5 w-full rounded-lg border border-[#DCE6DC] bg-white px-3.5 py-2.5 text-sm text-[#123524] focus:border-[#1B4332] focus:outline-none"
              >
                <option
                  v-for="guestCount in capacityOptions"
                  :key="guestCount"
                  :value="guestCount"
                >
                  {{ guestCount }} {{ guestCount === 1 ? 'guest' : 'guests' }}
                </option>
              </select>
            </div>

            <div>
              <label class="block text-xs font-medium text-[#123524]">
                Base nightly rate
              </label>
              <div class="relative mt-1.5">
                <span class="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-sm text-[#5A7265]">
                  $
                </span>
                <input
                  v-model.number="form.baseRate"
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  placeholder="95.00"
                  class="w-full rounded-lg border border-[#DCE6DC] bg-white py-2.5 pr-3.5 pl-7 text-sm text-[#123524] placeholder-[#8A9E93] focus:border-[#1B4332] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label class="block text-xs font-medium text-[#123524]">
                Description
              </label>
              <input
                v-model="form.description"
                type="text"
                placeholder="A compact garden-facing room with a queen bed."
                class="mt-1.5 w-full rounded-lg border border-[#DCE6DC] bg-white px-3.5 py-2.5 text-sm text-[#123524] placeholder-[#8A9E93] focus:border-[#1B4332] focus:outline-none"
              />
            </div>

            <div>
              <label class="block text-xs font-medium text-[#123524]">
                Facilities
              </label>
              <input
                v-model="form.facilitiesText"
                type="text"
                placeholder="Queen bed, Wi-Fi, garden view"
                class="mt-1.5 w-full rounded-lg border border-[#DCE6DC] bg-white px-3.5 py-2.5 text-sm text-[#123524] placeholder-[#8A9E93] focus:border-[#1B4332] focus:outline-none"
              />
            </div>

            <div>
              <label class="block text-xs font-medium text-[#123524]">
                Status
              </label>
              <select
                v-model="form.status"
                class="mt-1.5 w-full rounded-lg border border-[#DCE6DC] bg-white px-3.5 py-2.5 text-sm text-[#123524] focus:border-[#1B4332] focus:outline-none"
              >
                <option value="Draft">Draft</option>
                <option value="Active">Active</option>
              </select>
            </div>
          </div>

          <!-- Footer actions -->
          <div class="mt-6 flex items-center justify-end gap-2.5 border-t border-[#EBF1E9] pt-5">
            <button
              type="button"
              @click="goBack"
              class="rounded-lg border border-[#DCE6DC] bg-white px-4 py-2 text-xs font-semibold text-[#123524] transition hover:bg-[#F6F9F4]"
            >
              Cancel
            </button>
            <button
              type="submit"
              :disabled="submitting"
              class="rounded-lg bg-[#173F2D] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#102E20] disabled:opacity-50"
            >
              {{
                submitting
                  ? 'Saving...'
                  : isEditMode
                    ? 'Save changes'
                    : 'Add room type'
              }}
            </button>
          </div>
        </div>

        <!-- Right card: Room type image -->
        <div class="rounded-2xl border border-[#DCE6DC] bg-white p-6 shadow-2xs lg:col-span-4">
          <p class="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#6B8275]">
            MEDIA
          </p>
          <h2 class="mt-1 text-base font-semibold text-[#123524]">
            Room type image
          </h2>
          <p class="mt-1 text-xs leading-relaxed text-[#5A7265]">
            A landscape photo makes the room type easy to identify.
          </p>

          <input
            ref="fileInputRef"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            class="hidden"
            @change="handleFileChange"
          />

          <!-- Preview in Edit mode when image exists -->
          <div
            v-if="form.imageUrl"
            class="mt-4 overflow-hidden rounded-xl border border-[#DCE6DC]"
          >
            <img
              :src="form.imageUrl"
              :alt="form.name || 'Room type preview'"
              class="h-44 w-full object-cover"
            />
          </div>

          <!-- Upload / Replace box -->
          <div class="mt-4 rounded-xl border border-[#E3ECE2] bg-[#F4F8F2] p-4">
            <p class="text-[11px] text-[#5A7265]">
              JPG, PNG or WebP · up to 10 MB
            </p>
            <button
              type="button"
              @click="triggerFilePicker"
              class="mt-3 rounded-lg border border-[#DCE6DC] bg-white px-3.5 py-2 text-xs font-semibold text-[#123524] transition hover:bg-[#EDF3EA]"
            >
              {{ form.imageUrl ? 'Replace image' : 'Upload image' }}
            </button>
          </div>

          <p
            v-if="imageError"
            class="mt-2 text-xs text-[#991B1B]"
          >
            {{ imageError }}
          </p>
        </div>
      </form>
    </div>
  </section>
</template>