<!-- src/components/room-types/RoomTypeFormModal.vue -->
<script setup>
import { reactive, watch } from 'vue';

const props = defineProps({
  initialData: { type: Object, default: null },
  submitting: { type: Boolean, default: false },
});

const emit = defineEmits(['close', 'save']);

const form = reactive({
  name: '',
  code: '',
  description: '',
  facilitiesText: '',
  capacity: 2,
  baseRate: 100,
  status: 'Active',
  imageUrl: '',
});

watch(
  () => props.initialData,
  (val) => {
    if (val) {
      form.name = val.name ?? '';
      form.code = val.code ?? '';
      form.description = val.description ?? '';
      form.facilitiesText = (val.facilities || []).join(', ');
      form.capacity = val.capacity ?? 2;
      form.baseRate = val.baseRate ?? 100;
      form.status = val.status ?? 'Active';
      form.imageUrl = val.imageUrl ?? '';
    } else {
      form.name = '';
      form.code = '';
      form.description = '';
      form.facilitiesText = '';
      form.capacity = 2;
      form.baseRate = 100;
      form.status = 'Active';
      form.imageUrl = '';
    }
  },
  { immediate: true }
);

function submitForm() {
  const payload = {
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
  emit('save', payload);
}
</script>

<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-[#0F3D2E]/40 p-4">
    <div class="w-full max-w-lg rounded-xl border border-[#DCE6DC] bg-white p-6 shadow-xl">
      <h2 class="text-lg font-semibold text-[#0F3D2E]">
        {{ initialData ? 'Edit room type' : 'Add room type' }}
      </h2>

      <form @submit.prevent="submitForm" class="mt-4 space-y-4 text-sm">
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div class="sm:col-span-2">
            <label class="block text-xs font-medium text-[#0F3D2E]">
              Name <span class="text-[#DC2626]">*</span>
            </label>
            <input
              v-model="form.name"
              required
              type="text"
              placeholder="e.g. Deluxe King"
              class="mt-1 w-full rounded-md border border-[#D1D5DB] bg-white px-3 py-2 text-[#0F3D2E] placeholder:text-[#6B7280] focus:border-[#174A3A] focus:outline-none"
            />
          </div>
          <div>
            <label class="block text-xs font-medium text-[#0F3D2E]">
              Code <span class="text-[#DC2626]">*</span>
            </label>
            <input
              v-model="form.code"
              required
              maxlength="6"
              type="text"
              placeholder="DLK"
              class="mt-1 w-full rounded-md border border-[#D1D5DB] bg-white px-3 py-2 uppercase text-[#0F3D2E] placeholder:text-[#6B7280] focus:border-[#174A3A] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label class="block text-xs font-medium text-[#0F3D2E]">Description</label>
          <textarea
            v-model="form.description"
            rows="2"
            class="mt-1 w-full rounded-md border border-[#D1D5DB] bg-white px-3 py-2 text-[#0F3D2E] placeholder:text-[#6B7280] focus:border-[#174A3A] focus:outline-none"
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
            class="mt-1 w-full rounded-md border border-[#D1D5DB] bg-white px-3 py-2 text-[#0F3D2E] placeholder:text-[#6B7280] focus:border-[#174A3A] focus:outline-none"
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
              class="mt-1 w-full rounded-md border border-[#D1D5DB] bg-white px-3 py-2 text-[#0F3D2E] focus:border-[#174A3A] focus:outline-none"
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
              class="mt-1 w-full rounded-md border border-[#D1D5DB] bg-white px-3 py-2 text-[#0F3D2E] focus:border-[#174A3A] focus:outline-none"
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
            class="mt-1 w-full rounded-md border border-[#D1D5DB] bg-white px-3 py-2 text-[#0F3D2E] placeholder:text-[#6B7280] focus:border-[#174A3A] focus:outline-none"
          />
        </div>

        <div class="flex justify-end gap-2 pt-2">
          <button
            type="button"
            @click="emit('close')"
            class="rounded-md border border-[#DCE6DC] bg-white px-4 py-2 text-xs font-medium text-[#174A3A] transition hover:bg-[#F4F8F1]"
          >
            Cancel
          </button>
          <button
            type="submit"
            :disabled="submitting"
            class="rounded-md bg-[#174A3A] px-4 py-2 text-xs font-medium text-white transition hover:bg-[#0F3D2E] disabled:opacity-50"
          >
            {{ submitting ? 'Saving...' : 'Save' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>