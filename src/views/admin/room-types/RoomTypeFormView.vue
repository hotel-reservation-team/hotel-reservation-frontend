<!-- src/views/room-types/RoomTypeFormView.vue -->
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  ArrowLeft,
  BedDouble,
  CheckCircle2,
  CircleCheck,
  CircleX,
  DollarSign,
  FileText,
  Hash,
  ImagePlus,
  LoaderCircle,
  Plus,
  Pencil,
  TriangleAlert,
  Upload,
  Users,
  X,
} from 'lucide-vue-next';
import {
  roomTypeService,
  RoomTypeRequestError,
} from '../../../services/roomTypeService';
import type { RoomTypePayload, RoomTypeStatus } from '../../../types/roomType';
import RoomTypePageHeader from '../../../components/admin/room-types/RoomTypePageHeader.vue';
import RoomTypeNotice from '../../../components/admin/room-types/RoomTypeNotice.vue';

type FormField =
  | 'name'
  | 'code'
  | 'capacity'
  | 'baseRate'
  | 'description'
  | 'facilities'
  | 'status'
  | 'image';

const route = useRoute();
const router = useRouter();

const roomTypeId = computed<string | undefined>(() =>
  typeof route.params.id === 'string' ? route.params.id : undefined
);
const isEditMode = computed<boolean>(() => Boolean(roomTypeId.value));

const loading = ref<boolean>(false);
const submitting = ref<boolean>(false);
const error = ref<string | null>(null);
const successMessage = ref<string | null>(null);
const fileInputRef = ref<HTMLInputElement | null>(null);
const imageError = ref<string | null>(null);
const selectedImageFile = ref<File | null>(null);
const previewObjectUrl = ref<string | null>(null);
const existingImageUrl = ref<string>('');
const removeExistingImage = ref<boolean>(false);

const fieldErrors = reactive<Record<FormField, string>>({
  name: '',
  code: '',
  capacity: '',
  baseRate: '',
  description: '',
  facilities: '',
  status: '',
  image: '',
});

const form = reactive({
  name: '',
  code: '',
  capacity: '2',
  baseRate: '95',
  description: '',
  facilitiesText: '',
  status: 'Draft' as RoomTypeStatus,
  imageUrl: '',
});

const facilities = computed<string[]>(() =>
  form.facilitiesText
    .split(',')
    .map((facility) => facility.trim())
    .filter(Boolean)
);
const facilityDraft = ref<string>('');

function addFacility(): void {
  const facility = facilityDraft.value.trim();
  if (!facility) return;
  if (!facilities.value.some((item) => item.toLowerCase() === facility.toLowerCase())) {
    form.facilitiesText = [...facilities.value, facility].join(', ');
  }
  facilityDraft.value = '';
  clearFieldError('facilities');
}

function removeFacility(index: number): void {
  form.facilitiesText = facilities.value.filter((_, itemIndex) => itemIndex !== index).join(', ');
  clearFieldError('facilities');
}

onMounted(async () => {
  if (!roomTypeId.value) return;
  loading.value = true;
  error.value = null;
  try {
    const data = await roomTypeService.getById(roomTypeId.value);
    form.name = data.name;
    form.code = data.code;
    form.capacity = String(data.capacity);
    form.baseRate = String(data.baseRate);
    form.description = data.description;
    form.facilitiesText = data.facilities.join(', ');
    form.status = data.status;
    existingImageUrl.value = data.imageUrl;
    form.imageUrl = data.imageUrl;
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to load room type.';
  } finally {
    loading.value = false;
  }
});

function clearFieldError(field: FormField): void {
  fieldErrors[field] = '';
  if (field === 'image') imageError.value = null;
}

function triggerFilePicker(): void {
  clearFieldError('image');
  fileInputRef.value?.click();
}

function releasePreview(): void {
  if (previewObjectUrl.value) {
    URL.revokeObjectURL(previewObjectUrl.value);
    previewObjectUrl.value = null;
  }
}

function handleFileChange(event: Event): void {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = '';
  if (!file) return;

  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  const hasAllowedExtension = /\.(jpe?g|png|webp)$/i.test(file.name);
  const maxBytes = 10 * 1024 * 1024;

  if (!hasAllowedExtension || (file.type && !allowedTypes.includes(file.type))) {
    imageError.value = 'Please select a JPG, JPEG, PNG, or WEBP image.';
    fieldErrors.image = imageError.value;
    return;
  }

  if (file.size > maxBytes) {
    imageError.value = 'Image size must be 10 MB or less.';
    fieldErrors.image = imageError.value;
    return;
  }

  clearFieldError('image');
  selectedImageFile.value = file;
  removeExistingImage.value = false;
  releasePreview();
  previewObjectUrl.value = URL.createObjectURL(file);
  form.imageUrl = previewObjectUrl.value;
}

function removeImage(): void {
  selectedImageFile.value = null;
  releasePreview();
  form.imageUrl = '';
  removeExistingImage.value = Boolean(existingImageUrl.value);
  clearFieldError('image');
}

function keepExistingImage(): void {
  removeExistingImage.value = false;
  form.imageUrl = existingImageUrl.value;
  clearFieldError('image');
}

onBeforeUnmount(releasePreview);

function validateForm(): boolean {
  for (const field of Object.keys(fieldErrors) as FormField[]) {
    fieldErrors[field] = '';
  }
  error.value = null;
  successMessage.value = null;

  const name = form.name.trim();
  const code = form.code.trim();
  const capacity = Number(form.capacity);
  const rate = Number(form.baseRate);

  if (!name) fieldErrors.name = 'Room type name is required.';
  else if (name.length > 255) fieldErrors.name = 'Name must not exceed 255 characters.';

  if (!code) fieldErrors.code = 'Room type code is required.';
  else if (code.length > 50) fieldErrors.code = 'Code must not exceed 50 characters.';

  if (!String(form.capacity).trim()) fieldErrors.capacity = 'Capacity is required.';
  else if (!Number.isInteger(capacity) || capacity < 1 || capacity > 255) {
    fieldErrors.capacity = 'Capacity must be a whole number from 1 to 255.';
  }

  if (!String(form.baseRate).trim()) fieldErrors.baseRate = 'Nightly rate is required.';
  else if (!Number.isFinite(rate) || rate < 0) {
    fieldErrors.baseRate = 'Nightly rate must be a number greater than or equal to 0.';
  }

  if (imageError.value) fieldErrors.image = imageError.value;

  return !Object.values(fieldErrors).some(Boolean);
}

function mapValidationField(field: string): FormField | null {
  if (field === 'name') return 'name';
  if (field === 'code') return 'code';
  if (field === 'capacity') return 'capacity';
  if (field === 'base_nightly_rate' || field === 'baseRate') return 'baseRate';
  if (field === 'description') return 'description';
  if (field === 'status') return 'status';
  if (field === 'image' || field === 'image_url') return 'image';
  if (field === 'facilities' || field.startsWith('facilities.')) return 'facilities';
  return null;
}

async function handleSubmit(): Promise<void> {
  if (submitting.value || !validateForm()) return;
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
      .map((facility) => facility.trim())
      .filter(Boolean),
    status: form.status,
    imageUrl: '',
    ...(selectedImageFile.value ? { imageFile: selectedImageFile.value } : {}),
    ...(isEditMode.value && removeExistingImage.value
      ? { removeImage: true }
      : {}),
  };

  try {
    if (isEditMode.value && roomTypeId.value) {
      await roomTypeService.update(roomTypeId.value, payload);
      successMessage.value = 'Room type updated successfully.';
    } else {
      await roomTypeService.create(payload);
      successMessage.value = 'Room type created successfully.';
    }

    await new Promise<void>((resolve) => window.setTimeout(resolve, 900));
    await router.push({ name: 'room-types' });
  } catch (err) {
    if (err instanceof RoomTypeRequestError) {
      for (const [apiField, messages] of Object.entries(err.validationErrors)) {
        const formField = mapValidationField(apiField);
        if (formField && messages[0]) fieldErrors[formField] = messages[0];
      }
      error.value = Object.values(fieldErrors).some(Boolean) ? null : err.message;
    } else {
      error.value = err instanceof Error ? err.message : 'Failed to save room type.';
    }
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
  <section class="min-h-screen bg-[#F4F8F1] text-[#0F3D2E]">
    <div class="mx-auto max-w-7xl space-y-6">
      <RoomTypePageHeader
        :title="isEditMode ? 'Edit Room Type' : 'Create Room Type'"
        :description="isEditMode
          ? `Update ${form.name || 'this room category'} details, pricing, facilities, and image.`
          : 'Add a room category with clear guest capacity, pricing, and amenities.'"
      >
        <template #icon>
          <Pencil v-if="isEditMode" class="h-7 w-7 text-[#174A3A]" aria-hidden="true" />
          <Plus v-else class="h-7 w-7 text-[#174A3A]" aria-hidden="true" />
        </template>
        <template #actions>
          <button
            type="button"
            @click="goBack"
            class="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#174A3A] shadow-sm transition hover:bg-[#F4F8F1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#174A3A]"
          >
            <ArrowLeft class="h-4 w-4" aria-hidden="true" />
            <span>Back to Room Types</span>
          </button>
        </template>
      </RoomTypePageHeader>

      <RoomTypeNotice v-if="successMessage" tone="success" :message="successMessage" />
      <RoomTypeNotice v-if="error" tone="error" :message="error" />

      <div
        v-if="loading"
        class="grid grid-cols-1 gap-6 lg:grid-cols-12"
      >
        <div class="h-[600px] animate-pulse rounded-2xl border border-[#DCE6DC] bg-white lg:col-span-8" />
        <div class="h-[360px] animate-pulse rounded-2xl border border-[#DCE6DC] bg-white lg:col-span-4" />
      </div>

      <!-- Main two-column form -->
      <form
        v-else
        @submit.prevent="handleSubmit"
        class="grid grid-cols-1 items-start gap-5 lg:grid-cols-12"
      >
        <!-- Left card: Room type details -->
        <div class="rounded-2xl border border-[#DCE6DC] bg-white p-4 shadow-sm sm:p-6 lg:col-span-8">
          <div class="flex items-start gap-3 border-b border-[#DCE6DC] pb-4">
            <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F4F8F1] text-[#174A3A]"><BedDouble class="h-4.5 w-4.5" aria-hidden="true" /></span>
            <div>
              <h2 class="text-base font-semibold text-[#0F3D2E]">Room type information</h2>
              <p class="mt-0.5 text-xs leading-5 text-[#6B7280]">Set the name, capacity, pricing, and guest-facing details.</p>
            </div>
          </div>

          <div class="mt-5 grid grid-cols-1 gap-x-5 gap-y-4 text-sm sm:grid-cols-2">
            <div>
              <label for="room-name" class="flex items-center gap-1.5 text-xs font-semibold text-[#174A3A]">
                <BedDouble class="h-3.5 w-3.5" aria-hidden="true" />Room type name <span class="text-[#991B1B]" aria-hidden="true">*</span>
              </label>
              <input
                id="room-name"
                v-model="form.name"
                type="text"
                required
                maxlength="255"
                placeholder="Garden Studio"
                :aria-invalid="Boolean(fieldErrors.name)"
                :class="fieldErrors.name ? 'border-[#DC2626] ring-2 ring-[#DC2626]/10' : 'border-[#D1D5DB]'"
                @input="clearFieldError('name')"
                class="mt-1.5 h-11 w-full rounded-lg border bg-white px-3.5 text-sm text-[#0F3D2E] placeholder:text-[#6B7280] outline-none transition focus:border-[#174A3A] focus:ring-2 focus:ring-[#174A3A]/10"
              />
              <p class="mt-1.5 text-xs text-[#6B7280]">Use the name guests and staff will recognize.</p>
              <p v-if="fieldErrors.name" class="mt-1 text-xs font-medium text-[#991B1B]">{{ fieldErrors.name }}</p>
            </div>

            <div>
              <label for="room-code" class="flex items-center gap-1.5 text-xs font-semibold text-[#174A3A]">
                <Hash class="h-3.5 w-3.5" aria-hidden="true" />Room type code <span class="text-[#991B1B]" aria-hidden="true">*</span>
              </label>
              <input
                id="room-code"
                v-model="form.code"
                type="text"
                required
                maxlength="50"
                placeholder="GST"
                :aria-invalid="Boolean(fieldErrors.code)"
                :class="fieldErrors.code ? 'border-[#DC2626] ring-2 ring-[#DC2626]/10' : 'border-[#D1D5DB]'"
                @input="clearFieldError('code')"
                class="mt-1.5 h-11 w-full rounded-lg border bg-white px-3.5 text-sm uppercase text-[#0F3D2E] placeholder:text-[#6B7280] outline-none transition focus:border-[#174A3A] focus:ring-2 focus:ring-[#174A3A]/10"
              />
              <p class="mt-1.5 text-xs text-[#6B7280]">A short internal reference, such as GST or DLX.</p>
              <p v-if="fieldErrors.code" class="mt-1 text-xs font-medium text-[#991B1B]">{{ fieldErrors.code }}</p>
            </div>

            <div>
              <label for="room-capacity" class="flex items-center gap-1.5 text-xs font-semibold text-[#174A3A]">
                <Users class="h-3.5 w-3.5" aria-hidden="true" />Guest capacity <span class="text-[#991B1B]" aria-hidden="true">*</span>
              </label>
              <input
                id="room-capacity"
                v-model="form.capacity"
                type="number"
                min="1"
                max="255"
                step="1"
                required
                inputmode="numeric"
                :aria-invalid="Boolean(fieldErrors.capacity)"
                :class="fieldErrors.capacity ? 'border-[#DC2626] ring-2 ring-[#DC2626]/10' : 'border-[#D1D5DB]'"
                @input="clearFieldError('capacity')"
                class="mt-1.5 h-11 w-full rounded-lg border bg-white px-3.5 text-sm text-[#0F3D2E] outline-none transition focus:border-[#174A3A] focus:ring-2 focus:ring-[#174A3A]/10"
              />
              <p class="mt-1.5 text-xs text-[#6B7280]">Maximum number of guests for this room type.</p>
              <p v-if="fieldErrors.capacity" class="mt-1 text-xs font-medium text-[#991B1B]">{{ fieldErrors.capacity }}</p>
            </div>

            <div>
              <label for="room-rate" class="flex items-center gap-1.5 text-xs font-semibold text-[#174A3A]">
                <DollarSign class="h-3.5 w-3.5" aria-hidden="true" />Base nightly rate <span class="text-[#991B1B]" aria-hidden="true">*</span>
              </label>
              <div class="relative mt-1.5">
                <DollarSign class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" aria-hidden="true" />
                <input
                  id="room-rate"
                  v-model="form.baseRate"
                  type="number"
                  min="0"
                  step="any"
                  required
                  @input="clearFieldError('baseRate')"
                  :aria-invalid="Boolean(fieldErrors.baseRate)"
                  :class="fieldErrors.baseRate ? 'border-[#DC2626] ring-2 ring-[#DC2626]/10' : 'border-[#D1D5DB]'"
                  placeholder="95.00"
                  class="h-11 w-full rounded-lg border bg-white pl-9 pr-3.5 text-sm text-[#0F3D2E] placeholder:text-[#6B7280] outline-none transition focus:border-[#174A3A] focus:ring-2 focus:ring-[#174A3A]/10"
                />
              </div>
              <p class="mt-1.5 text-xs text-[#6B7280]">Standard rate per night before any adjustments.</p>
              <p v-if="fieldErrors.baseRate" class="mt-1 text-xs font-medium text-[#991B1B]">{{ fieldErrors.baseRate }}</p>
            </div>

            <div class="sm:col-span-2">
              <label for="room-description" class="flex items-center gap-1.5 text-xs font-semibold text-[#174A3A]">
                <FileText class="h-3.5 w-3.5" aria-hidden="true" />Description
              </label>
              <textarea
                id="room-description"
                v-model="form.description"
                @input="clearFieldError('description')"
                rows="3"
                placeholder="A compact garden-facing room with a queen bed."
                class="mt-1.5 w-full resize-y rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-3 text-sm text-[#0F3D2E] placeholder:text-[#6B7280] outline-none transition focus:border-[#174A3A] focus:ring-2 focus:ring-[#174A3A]/10"
              />
              <p class="mt-1.5 text-xs text-[#6B7280]">Add a short summary to help staff identify the category.</p>
              <p v-if="fieldErrors.description" class="mt-1 text-xs font-medium text-[#991B1B]">{{ fieldErrors.description }}</p>
            </div>

            <div class="sm:col-span-2">
              <label for="facility-draft" class="block text-xs font-semibold text-[#174A3A]">Facilities and amenities</label>
              <p class="mt-1 text-xs text-[#6B7280]">Add amenities one at a time. Select the X to remove an item.</p>
              <div v-if="facilities.length" class="mt-3 flex flex-wrap gap-2">
                <span v-for="(facility, index) in facilities" :key="`${facility}-${index}`" class="inline-flex items-center gap-1.5 rounded-full border border-[#DCE6DC] bg-[#F4F8F1] py-1 pl-3 pr-1.5 text-xs font-medium text-[#174A3A]">
                  {{ facility }}
                  <button type="button" :aria-label="`Remove ${facility}`" @click="removeFacility(index)" class="inline-flex h-5 w-5 items-center justify-center rounded-full text-[#174A3A] transition hover:bg-white hover:text-[#991B1B] focus-visible:outline-2 focus-visible:outline-[#174A3A]">
                    <X class="h-3 w-3" aria-hidden="true" />
                  </button>
                </span>
              </div>
              <div class="mt-3 flex gap-2">
                <input
                  id="facility-draft"
                  v-model="facilityDraft"
                  type="text"
                  placeholder="e.g. Wi-Fi, king bed, balcony"
                  class="h-11 min-w-0 flex-1 rounded-lg border border-[#D1D5DB] bg-white px-3.5 text-sm text-[#0F3D2E] placeholder:text-[#6B7280] outline-none transition focus:border-[#174A3A] focus:ring-2 focus:ring-[#174A3A]/10"
                  @keydown.enter.prevent="addFacility"
                />
                <button type="button" @click="addFacility" class="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-lg border border-[#DCE6DC] bg-white px-3 text-sm font-semibold text-[#174A3A] transition hover:bg-[#F4F8F1] focus-visible:outline-2 focus-visible:outline-[#174A3A]">
                  <Plus class="h-4 w-4" aria-hidden="true" /><span>Add</span>
                </button>
              </div>
              <p v-if="fieldErrors.facilities" class="mt-1 text-xs font-medium text-[#991B1B]">{{ fieldErrors.facilities }}</p>
            </div>

            <div>
              <label for="room-status" class="flex items-center gap-1.5 text-xs font-semibold text-[#174A3A]">
                <CircleCheck class="h-3.5 w-3.5" aria-hidden="true" />Status
              </label>
              <select
                id="room-status"
                v-model="form.status"
                @change="clearFieldError('status')"
                class="mt-1.5 h-11 w-full rounded-lg border border-[#D1D5DB] bg-white px-3.5 text-sm text-[#0F3D2E] outline-none transition focus:border-[#174A3A] focus:ring-2 focus:ring-[#174A3A]/10"
              >
                <option value="Draft">Draft</option>
                <option value="Active">Active</option>
              </select>
              <p class="mt-1.5 text-xs text-[#6B7280]">Draft types stay unpublished until activated.</p>
              <p v-if="fieldErrors.status" class="mt-1 text-xs font-medium text-[#991B1B]">{{ fieldErrors.status }}</p>
            </div>
          </div>

          <!-- Footer actions -->
          <div class="mt-6 flex flex-col-reverse gap-2.5 border-t border-[#DCE6DC] pt-5 sm:flex-row sm:items-center sm:justify-end">
            <button
              type="button"
              @click="goBack"
              class="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[#D1D5DB] bg-white px-4 py-2.5 text-sm font-semibold text-[#174A3A] transition hover:bg-[#F4F8F1] focus-visible:outline-2 focus-visible:outline-[#174A3A]"
            >
              <X class="h-4 w-4" aria-hidden="true" />Cancel
            </button>
            <button
              type="submit"
              :disabled="submitting || loading"
              class="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#174A3A] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0F3D2E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#174A3A] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <LoaderCircle v-if="submitting" class="h-4 w-4 animate-spin" aria-hidden="true" />
              <CheckCircle2 v-else class="h-4 w-4" aria-hidden="true" />
              {{ submitting ? (successMessage ? 'Done' : 'Saving...') : isEditMode ? 'Save changes' : 'Create Room Type' }}
            </button>
          </div>
        </div>

        <!-- Right card: Room type image -->
        <div class="rounded-2xl border border-[#DCE6DC] bg-white p-4 shadow-sm lg:col-span-4 sm:p-6">
          <div class="flex items-start gap-3 border-b border-[#DCE6DC] pb-4">
            <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F4F8F1] text-[#174A3A]"><ImagePlus class="h-4.5 w-4.5" aria-hidden="true" /></span>
            <div>
              <h2 class="text-base font-semibold text-[#0F3D2E]">Room type image</h2>
              <p class="mt-0.5 text-xs leading-5 text-[#6B7280]">Choose a clear photo for this room category.</p>
            </div>
          </div>

          <input
            ref="fileInputRef"
            type="file"
            accept="image/jpeg,.jpg,.jpeg,image/png,.png,image/webp,.webp"
            class="hidden"
            @change="handleFileChange"
          />

          <div
            v-if="form.imageUrl"
            class="relative mt-5 overflow-hidden rounded-xl border border-[#D1D5DB] bg-[#F4F8F1]"
          >
            <img
              :src="form.imageUrl"
              :alt="form.name || 'Room type preview'"
              class="h-52 w-full object-cover"
            />
            <span class="absolute bottom-2 left-2 rounded-md bg-[#0F3D2E]/80 px-2 py-1 text-[11px] font-medium text-white">Image preview</span>
          </div>
          <button
            v-else
            type="button"
            @click="triggerFilePicker"
            :aria-invalid="Boolean(fieldErrors.image || imageError)"
            class="mt-5 flex min-h-48 w-full flex-col items-center justify-center rounded-xl border border-dashed px-5 py-6 text-center transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#174A3A]"
            :class="fieldErrors.image || imageError ? 'border-[#DC2626] bg-[#FEF2F2]' : 'border-[#DCE6DC] bg-[#F4F8F1] hover:border-[#174A3A] hover:bg-[#F4F8F1]'"
          >
            <span class="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#174A3A] shadow-sm"><ImagePlus class="h-5 w-5" aria-hidden="true" /></span>
            <span class="mt-3 text-sm font-semibold text-[#174A3A]">Choose an image</span>
            <span class="mt-1 text-xs text-[#6B7280]">Select a photo from your device</span>
            <span class="mt-3 inline-flex items-center gap-1.5 rounded-md border border-[#D1D5DB] bg-white px-3 py-1.5 text-xs font-semibold text-[#174A3A]"><Upload class="h-3.5 w-3.5" aria-hidden="true" />Browse files</span>
          </button>

          <div class="mt-3 flex flex-wrap items-center justify-between gap-2">
            <p class="text-xs text-[#6B7280]">JPG, JPEG, PNG or WEBP · up to 10 MB</p>
            <button
              v-if="form.imageUrl"
              type="button"
              @click="triggerFilePicker"
              class="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-semibold text-[#174A3A] transition hover:bg-[#F4F8F1] focus-visible:outline-2 focus-visible:outline-[#174A3A]"
            >
              <Upload class="h-3.5 w-3.5" aria-hidden="true" />Replace image
            </button>
          </div>

          <p
            v-if="removeExistingImage"
            role="status"
            class="mt-3 flex items-start gap-2 rounded-lg border border-[#DCE6DC] bg-[#FFFBEB] px-3 py-2.5 text-xs leading-5 text-[#92400E]"
          >
            <TriangleAlert class="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D97706]" aria-hidden="true" />The existing image will be removed when you save.
          </p>

          <button
            v-if="form.imageUrl || removeExistingImage"
            type="button"
            @click="removeExistingImage ? keepExistingImage() : removeImage()"
            class="mt-3 inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#FECACA] bg-white px-3.5 py-2 text-xs font-semibold text-[#991B1B] transition hover:bg-[#FEF2F2] focus-visible:outline-2 focus-visible:outline-[#991B1B]"
          >
            <X class="h-3.5 w-3.5" aria-hidden="true" />{{ removeExistingImage ? 'Keep existing image' : 'Remove image' }}
          </button>

          <p
            v-if="fieldErrors.image || imageError"
            role="alert"
            class="mt-2 flex items-start gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2.5 text-xs leading-5 text-[#991B1B]"
          >
            <CircleX class="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#DC2626]" aria-hidden="true" />
            {{ fieldErrors.image || imageError }}
          </p>
        </div>
      </form>
    </div>
  </section>
</template>
