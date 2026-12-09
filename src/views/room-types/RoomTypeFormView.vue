<!-- src/views/room-types/RoomTypeFormView.vue -->
<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { roomTypeService } from '../../services/roomTypeService';
import type { RoomTypePayload, RoomTypeStatus } from '../../types/roomType';

const route = useRoute();
const router = useRouter();

const roomTypeId = computed<string | undefined>(() =>
  typeof route.params.id === 'string' ? route.params.id : undefined
);
const isEditMode = computed<boolean>(() => Boolean(roomTypeId.value));

const loading = ref<boolean>(false);
const submitting = ref<boolean>(false);
const error = ref<string | null>(null);

const form = reactive({
  name: '',
  code: '',
  description: '',
  facilitiesText: '',
  capacity: 2,
  baseRate: 100,
  status: 'Active' as RoomTypeStatus,
  imageUrl: '',
});

onMounted(async () => {
  if (!roomTypeId.value) return;
  loading.value = true;
  error.value = null;
  try {
    const data = await roomTypeService.getById(roomTypeId.value);
    form.name = data.name;
    form.code = data.code;
    form.description = data.description;
    form.facilitiesText = data.facilities.join(', ');
    form.capacity = data.capacity;
    form.baseRate = data.baseRate;
    form.status = data.status;
    form.imageUrl = data.imageUrl;
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to load room type.';
  } finally {
    loading.value = false;
  }
});

async function handleSubmit(): Promise<void> {
  submitting.value = true;
  error.value = null;

  const payload: RoomTypePayload = {
    name: form.name.trim(),
    code: form.code.trim().toUpperCase(),
    description: form.description.trim(),
    facilities: form.facilitiesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    capacity: Number(form.capacity),
    baseRate: Number(form.baseRate),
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
  router.push({ name: 'room-types' });
}
</script>

<template>
  <section class="min-h-screen bg-[#F4F8F1] px-6 py-6 text-[#0F3D2E]">
    <div class="mx-auto max-w-3xl space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <p class="text-[11px] font-semibold uppercase tracking-wider text-[#174A3A]">
            Property Inventory
          </p>
          <h1 class="mt-1 text-2xl font-bold text-[#0F3D2E]">
            {{ isEditMode ? 'Edit room type' : 'Add room type' }}
          </h1>
        </div>
        <button
          type="button"
          @click="goBack"
          class="rounded-md border border-[#DCE6DC] bg-white px-3.5 py-2 text-xs font-medium text-[#174A3A] hover:bg-[#F4F8F1]"
        >
          Back to list
        </button>
      </div>

      <div
        v-if="error"
        class="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]"
      >
        {{ error }}
      </div>

      <div
        v-if="loading"
        class="h-80 animate-pulse rounded-xl border border-[#DCE6DC] bg-white p-6"
      />

      <form
        v-else
        @submit.prevent="handleSubmit"
        class="space-y-4 rounded-xl border border-[#DCE6DC] bg-white p-6 text-sm shadow-xs"
      >
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div class="sm:col-span-2">
            <label class="block text-xs font-medium text-[#0F3D2E]">
              Name <span class="text-[#DC2626]">*</span>
            </label>
            <input
              v-model="form.name"
              type="text"
              required
              placeholder="e.g. Deluxe King"
              class="mt-1 w-full rounded-md border border-[#D1D5DB] px-3 py-2 text-[#0F3D2E] focus:border-[#174A3A] focus:outline-none"
            />
          </div>
          <div>
            <label class="block text-xs font-medium text-[#0F3D2E]">
              Code <span class="text-[#DC2626]">*</span>
            </label>
            <input
              v-model="form.code"
              type="text"
              required
              maxlength="6"
              placeholder="DLK"
              class="mt-1 w-full rounded-md border border-[#D1D5DB] px-3 py-2 uppercase text-[#0F3D2E] focus:border-[#174A3A] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label class="block text-xs font-medium text-[#0F3D2E]">Description</label>
          <textarea
            v-model="form.description"
            rows="3"
            class="mt-1 w-full rounded-md border border-[#D1D5DB] px-3 py-2 text-[#0F3D2E] focus:border-[#174A3A] focus:outline-none"
          />
        </div>

        <div>
          <label class="block text-xs font-medium text-[#0F3D2E]">
            Facilities (comma-separated)
          </label>
          <input
            v-model="form.facilitiesText"
            type="text"
            placeholder="King bed, Wi-Fi, Balcony"
            class="mt-1 w-full rounded-md border border-[#D1D5DB] px-3 py-2 text-[#0F3D2E] focus:border-[#174A3A] focus:outline-none"
          />
        </div>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label class="block text-xs font-medium text-[#0F3D2E]">Capacity (guests)</label>
            <input
              v-model.number="form.capacity"
              type="number"
              min="1"
              required
              class="mt-1 w-full rounded-md border border-[#D1D5DB] px-3 py-2 text-[#0F3D2E] focus:border-[#174A3A] focus:outline-none"
            />
          </div>
          <div>
            <label class="block text-xs font-medium text-[#0F3D2E]">Base rate ($ / night)</label>
            <input
              v-model.number="form.baseRate"
              type="number"
              min="0"
              step="0.01"
              required
              class="mt-1 w-full rounded-md border border-[#D1D5DB] px-3 py-2 text-[#0F3D2E] focus:border-[#174A3A] focus:outline-none"
            />
          </div>
          <div>
            <label class="block text-xs font-medium text-[#0F3D2E]">Status</label>
            <select
              v-model="form.status"
              class="mt-1 w-full rounded-md border border-[#D1D5DB] bg-white px-3 py-2 text-[#0F3D2E] focus:border-[#174A3A] focus:outline-none"
            >
              <option value="Active">Active</option>
              <option value="Draft">Draft</option>
            </select>
          </div>
        </div>

        <div>
          <label class="block text-xs font-medium text-[#0F3D2E]">Image URL</label>
          <input
            v-model="form.imageUrl"
            type="url"
            placeholder="https://..."
            class="mt-1 w-full rounded-md border border-[#D1D5DB] px-3 py-2 text-[#0F3D2E] focus:border-[#174A3A] focus:outline-none"
          />
        </div>

        <div class="flex justify-end gap-2 pt-3">
          <button
            type="button"
            @click="goBack"
            class="rounded-md border border-[#DCE6DC] bg-white px-4 py-2 text-xs font-medium text-[#174A3A] hover:bg-[#F4F8F1]"
          >
            Cancel
          </button>
          <button
            type="submit"
            :disabled="submitting"
            class="rounded-md bg-[#174A3A] px-4 py-2 text-xs font-medium text-white hover:bg-[#0F3D2E] disabled:opacity-50"
          >
            {{ submitting ? 'Saving...' : isEditMode ? 'Update room type' : 'Create room type' }}
          </button>
        </div>
      </form>
    </div>
  </section>
</template>