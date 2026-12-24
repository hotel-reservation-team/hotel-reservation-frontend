<script setup lang="ts">
import { computed, defineComponent, h, onMounted, reactive, ref, watch } from 'vue';
import {
  AlertCircle,
  BedDouble,
  CalendarDays,
  LoaderCircle,
  UserRound,
} from 'lucide-vue-next';
import { roomService } from '../../services/roomService';
import { roomTypeService } from '../../services/roomTypeService';
import { reservationService } from '../../services/reservationService';
import type { ReservationInput } from '../../composables/useReservations';
import type { Reservation } from '../../types/reservation';
import type { Room } from '../../types/room';
import type { RoomType } from '../../types/roomType';
import ReservationPriceSummary from './ReservationPriceSummary.vue';

const Field = defineComponent({
  props: {
    label: { type: String, required: true },
    id: { type: String, required: true },
    error: { type: String, default: '' },
  },
  setup(fieldProps, { slots }) {
    return () =>
      h('div', [
        h(
          'label',
          {
            for: fieldProps.id,
            class: 'mb-1.5 block text-xs font-medium text-[#183B30]',
          },
          fieldProps.label,
        ),
        slots.default?.(),
        fieldProps.error
          ? h(
              'p',
              { class: 'mt-1.5 text-xs text-[#B42323]', role: 'alert' },
              fieldProps.error,
            )
          : null,
      ]);
  },
});

const props = withDefaults(
  defineProps<{
    reservation?: Reservation;
    submitting?: boolean;
    submitLabel?: string;
  }>(),
  {
    submitting: false,
    submitLabel: 'Create Reservation',
  },
);
const emit = defineEmits<{ submit: [reservation: ReservationInput] }>();
const loading = ref(true);
const loadError = ref('');
const rooms = ref<Room[]>([]);
const roomTypes = ref<RoomType[]>([]);
const reservations = ref<Reservation[]>([]);
const errors = reactive<Record<string, string>>({});
const today = new Date().toISOString().slice(0, 10);
const originalNights = props.reservation
  ? Math.max(
      0,
      Math.round(
        (Date.parse(`${props.reservation.checkOut}T00:00:00Z`) -
          Date.parse(`${props.reservation.checkIn}T00:00:00Z`)) /
          86_400_000,
      ),
    )
  : 0;
const fallbackNightlyRate =
  props.reservation?.nightlyRate ??
  (originalNights
    ? (props.reservation?.totalPrice ?? 0) / originalNights
    : 0);
const form = reactive({
  guestName: props.reservation?.guestName ?? '',
  email: props.reservation?.email ?? '',
  phone: props.reservation?.phone ?? '',
  checkIn: props.reservation?.checkIn ?? '',
  checkOut: props.reservation?.checkOut ?? '',
  adults: props.reservation?.adults ?? 1,
  children: props.reservation?.children ?? 0,
  roomTypeId: '',
  roomNumber: props.reservation?.roomNumber ?? '',
  status: props.reservation?.status ?? 'Pending',
  specialRequests: props.reservation?.specialRequests ?? '',
});

onMounted(async () => {
  loading.value = true;
  loadError.value = '';
  try {
    const [roomData, typeData, reservationData] = await Promise.all([
      roomService.getRooms(),
      roomTypeService.getAll(),
      reservationService.getAll(),
    ]);
    rooms.value = roomData;
    roomTypes.value = typeData;
    reservations.value = reservationData;
    const currentRoom = roomData.find((room) =>
      (props.reservation?.roomId && room.id === props.reservation.roomId) ||
      room.roomNumber === props.reservation?.roomNumber
    );
    const existingName = props.reservation?.roomType.toLowerCase() ?? '';
    const matchedType =
      typeData.find(
        (type) => type.name.toLowerCase() === currentRoom?.roomTypeName.toLowerCase(),
      ) ??
      typeData.find(
        (type) =>
          existingName.includes(type.name.toLowerCase()) ||
          type.name.toLowerCase().includes(existingName),
      );
    form.roomTypeId = props.reservation && !currentRoom
      ? 'legacy'
      : (matchedType?.id ?? '');
    if (currentRoom) form.roomNumber = currentRoom.roomNumber;
  } catch (error) {
    loadError.value = error instanceof Error
      ? error.message
      : 'Could not load room choices. Please try again.';
  } finally {
    loading.value = false;
  }
});

const selectedRoomType = computed(() => roomTypes.value.find((type) => type.id === form.roomTypeId));
const nights = computed(() => {
  if (!form.checkIn || !form.checkOut) return 0;
  const checkIn = Date.parse(`${form.checkIn}T00:00:00Z`);
  const checkOut = Date.parse(`${form.checkOut}T00:00:00Z`);
  return Math.max(0, Math.round((checkOut - checkIn) / 86_400_000));
});
const nightlyRate = computed(() => selectedRoomType.value?.baseRate ?? fallbackNightlyRate);
const totalPrice = computed(() => nights.value * nightlyRate.value);
const availableRooms = computed(() =>
  rooms.value.filter((room) => {
    if (form.roomTypeId === 'legacy') return false;
    if (room.roomTypeId !== form.roomTypeId) return false;

    const isCurrentRoom = room.roomNumber === props.reservation?.roomNumber;
    if ((room.roomStatus !== 'Available' || room.housekeepingStatus !== 'Ready') && !isCurrentRoom) return false;

    const guestCount = Number(form.adults) + Number(form.children);
    if (room.capacity < guestCount) return false;

    if (!form.checkIn || !form.checkOut || nights.value < 1) {
      return isCurrentRoom || room.roomStatus === 'Available';
    }

    const overlaps = reservations.value.some((reservation) => {
      const sameRoom = reservation.roomId
        ? reservation.roomId === room.id
        : reservation.roomNumber === room.roomNumber;
      const sameReservation = reservation.id === props.reservation?.id;
      const active = reservation.status !== 'Cancelled';
      const datesOverlap =
        form.checkIn < reservation.checkOut &&
        reservation.checkIn < form.checkOut;

      return active && sameRoom && !sameReservation && datesOverlap;
    });

    return !overlaps;
  }),
);

watch(availableRooms, (choices) => {
  const roomStillAvailable = choices.some(
    (room) => room.roomNumber === form.roomNumber,
  );
  if (form.roomTypeId !== 'legacy' && form.roomNumber && !roomStillAvailable) {
    form.roomNumber = '';
  }
});
watch(() => form.checkIn, (value) => {
  if (value && form.checkOut && form.checkOut <= value) form.checkOut = '';
});

function formatPrice(value: number): string {
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
}

function validate(): boolean {
  Object.keys(errors).forEach((key) => delete errors[key]);
  if (!form.guestName.trim()) errors.guestName = 'Enter the guest’s full name.';
  if (!form.email.trim()) errors.email = 'Enter an email address.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    errors.email = 'Enter a valid email address.';
  }
  if (!form.phone.trim()) errors.phone = 'Enter a phone number.';
  else if (!/^\+?[0-9()\s.-]{7,20}$/.test(form.phone.trim())) {
    errors.phone = 'Enter a valid phone number.';
  }
  if (!form.checkIn) errors.checkIn = 'Choose a check-in date.';
  if (!form.checkOut) errors.checkOut = 'Choose a check-out date.';
  else if (form.checkIn && form.checkOut <= form.checkIn) errors.checkOut = 'Check-out must be after check-in.';
  if (!Number.isInteger(Number(form.adults)) || Number(form.adults) < 1) {
    errors.adults = 'At least one adult is required.';
  }
  if (!Number.isInteger(Number(form.children)) || Number(form.children) < 0) {
    errors.children = 'Children must be zero or more.';
  }
  if (!form.roomTypeId) errors.roomTypeId = 'Choose a room type.';
  const roomIsAvailable = availableRooms.value.some(
    (room) => room.roomNumber === form.roomNumber,
  );
  if (
    !form.roomNumber ||
    (form.roomTypeId !== 'legacy' && !roomIsAvailable)
  ) {
    errors.roomNumber = 'Choose an available room for these dates.';
  }
  return Object.keys(errors).length === 0;
}

function submit(): void {
  if (loading.value) return;
  if (!validate()) return;
  const selectedRoom = availableRooms.value.find((room) => room.roomNumber === form.roomNumber);
  const roomType = selectedRoomType.value;
  const canKeepExistingRoom = form.roomTypeId === 'legacy' && props.reservation?.roomNumber === form.roomNumber;
  if ((!selectedRoom || !roomType) && !canKeepExistingRoom) return;
  emit('submit', {
    roomId: selectedRoom?.id ?? '',
    guestName: form.guestName.trim(),
    email: form.email.trim(),
    phone: form.phone.trim(),
    roomNumber: selectedRoom?.roomNumber ?? props.reservation!.roomNumber,
    roomType: roomType?.name ?? props.reservation!.roomType,
    checkIn: form.checkIn,
    checkOut: form.checkOut,
    totalPrice: totalPrice.value,
    nightlyRate: nightlyRate.value,
    adults: Number(form.adults),
    children: Number(form.children),
    specialRequests: form.specialRequests.trim(),
    status: form.status,
    createdAt: props.reservation?.createdAt ?? new Date().toISOString().slice(0, 10),
  });
}
</script>

<template>
  <div
    v-if="loading"
    class="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1fr)_320px]"
    aria-live="polite"
    aria-label="Loading reservation form"
  >
    <div class="h-[580px] animate-pulse rounded-xl border border-[#E3EBE5] bg-white" />
    <div class="h-48 animate-pulse rounded-xl border border-[#E3EBE5] bg-white" />
  </div>
  <div
    v-else-if="loadError"
    class="rounded-xl border border-[#FECACA] bg-white p-6 text-sm text-[#991B1B]"
    role="alert"
  >
    {{ loadError }}
  </div>
  <form
    v-else
    novalidate
    class="grid min-w-0 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px]"
    @submit.prevent="submit"
  >
    <div class="min-w-0 space-y-5">
      <section
        class="rounded-xl border border-[#E3EBE5] bg-white p-4 shadow-[0_4px_16px_rgba(24,59,48,0.035)] sm:p-6"
      >
        <div class="flex items-center gap-2">
          <span class="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EFF5F0] text-[#24634B]">
            <UserRound :size="17" />
          </span>
          <div>
            <h2 class="text-base font-semibold text-[#183B30]">Guest Information</h2>
            <p class="text-xs text-[#88948D]">Contact details for the primary guest.</p>
          </div>
        </div>
        <div class="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="Full name" id="guestName" :error="errors.guestName" class="sm:col-span-2">
            <input
              id="guestName"
              v-model="form.guestName"
              autocomplete="name"
              class="form-input"
              placeholder="Guest full name"
            />
          </Field>
          <Field label="Email" id="email" :error="errors.email">
            <input
              id="email"
              v-model="form.email"
              type="email"
              autocomplete="email"
              class="form-input"
              placeholder="guest@example.com"
            />
          </Field>
          <Field label="Phone number" id="phone" :error="errors.phone">
            <input
              id="phone"
              v-model="form.phone"
              type="tel"
              autocomplete="tel"
              class="form-input"
              placeholder="+855 12 345 678"
            />
          </Field>
        </div>
      </section>

      <section
        class="rounded-xl border border-[#E3EBE5] bg-white p-4 shadow-[0_4px_16px_rgba(24,59,48,0.035)] sm:p-6"
      >
        <div class="flex items-center gap-2">
          <span class="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EFF5F0] text-[#24634B]">
            <CalendarDays :size="17" />
          </span>
          <div>
            <h2 class="text-base font-semibold text-[#183B30]">Stay Information</h2>
            <p class="text-xs text-[#88948D]">Choose dates and the number of guests.</p>
          </div>
        </div>
        <div class="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="Check-in date" id="checkIn" :error="errors.checkIn">
            <input
              id="checkIn"
              v-model="form.checkIn"
              type="date"
              :min="props.reservation ? undefined : today"
              class="form-input"
            />
          </Field>
          <Field label="Check-out date" id="checkOut" :error="errors.checkOut">
            <input
              id="checkOut"
              v-model="form.checkOut"
              type="date"
              :min="form.checkIn || today"
              class="form-input"
            />
          </Field>
          <Field label="Adults" id="adults" :error="errors.adults">
            <input
              id="adults"
              v-model.number="form.adults"
              type="number"
              min="1"
              step="1"
              class="form-input"
            />
          </Field>
          <Field label="Children" id="children" :error="errors.children">
            <input
              id="children"
              v-model.number="form.children"
              type="number"
              min="0"
              step="1"
              class="form-input"
            />
          </Field>
        </div>
      </section>

      <section
        class="rounded-xl border border-[#E3EBE5] bg-white p-4 shadow-[0_4px_16px_rgba(24,59,48,0.035)] sm:p-6"
      >
        <div class="flex items-center gap-2">
          <span class="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EFF5F0] text-[#24634B]">
            <BedDouble :size="17" />
          </span>
          <div>
            <h2 class="text-base font-semibold text-[#183B30]">Room Information</h2>
            <p class="text-xs text-[#88948D]">Available rooms update with dates and room type.</p>
          </div>
        </div>
        <div class="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="Room type" id="roomType" :error="errors.roomTypeId"><select id="roomType" v-model="form.roomTypeId" class="form-input"><option value="">Select a room type</option><option v-if="props.reservation && form.roomTypeId === 'legacy'" value="legacy">Current type: {{ props.reservation.roomType }}</option><option v-for="type in roomTypes" :key="type.id" :value="type.id">{{ type.name }} · {{ formatPrice(type.baseRate) }} / night</option></select></Field>
          <Field label="Available room" id="roomNumber" :error="errors.roomNumber"><select id="roomNumber" v-model="form.roomNumber" class="form-input" :disabled="!form.roomTypeId"><option value="">{{ form.roomTypeId ? 'Select an available room' : 'Choose a room type first' }}</option><option v-if="props.reservation && form.roomTypeId === 'legacy'" :value="props.reservation.roomNumber">Current room {{ props.reservation.roomNumber }}</option><option v-for="room in availableRooms" :key="room.id" :value="room.roomNumber">Room {{ room.roomNumber }} · {{ room.roomTypeName }}</option></select></Field>
          <p v-if="form.roomTypeId && form.checkIn && form.checkOut && availableRooms.length === 0" class="text-xs text-[#B45309] sm:col-span-2">No rooms of this type are available for the selected dates and guest count.</p>
        </div>
      </section>

      <section class="rounded-xl border border-[#E3EBE5] bg-white p-4 shadow-[0_4px_16px_rgba(24,59,48,0.035)] sm:p-6">
        <h2 class="text-base font-semibold text-[#183B30]">Additional Information</h2><p class="mt-0.5 text-xs text-[#88948D]">Optional details for the hotel team.</p>
        <label for="specialRequests" class="sr-only">Special requests</label><textarea id="specialRequests" v-model="form.specialRequests" rows="3" maxlength="1000" placeholder="Add special requests or notes" class="form-input mt-4 resize-y" />
      </section>
    </div>

    <div class="min-w-0 space-y-4">
      <div class="rounded-xl border border-[#E3EBE5] bg-white p-4 shadow-[0_4px_16px_rgba(24,59,48,0.035)] sm:p-5"><ReservationPriceSummary :nights="nights" :nightly-rate="nightlyRate" :total-price="totalPrice" /></div>
      <div v-if="Object.keys(errors).length" class="flex items-start gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs text-[#991B1B]" role="alert"><AlertCircle :size="15" class="mt-0.5 shrink-0" /><span>Please review the highlighted fields before continuing.</span></div>
      <div class="grid grid-cols-1 gap-3">
        <button
          type="submit"
          :disabled="submitting || loading"
          class="flex min-h-14 w-full items-center justify-center gap-2 rounded-lg bg-[#174A3A] px-6 py-4 text-base font-semibold text-white hover:bg-[#103F31] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <LoaderCircle v-if="submitting" :size="18" class="animate-spin" />
          {{ submitting ? 'Saving…' : submitLabel }}
        </button>
        <button
          type="button"
          class="min-h-14 w-full rounded-lg border border-[#DCE6DC] bg-white px-6 py-4 text-base font-semibold text-[#183B30] hover:bg-[#F4F8F1]"
          @click="$emit('cancel')"
        >
          Cancel
        </button>
      </div>
    </div>
  </form>
</template>

<style scoped>
.form-input { width: 100%; border: 1px solid #DCE6DC; border-radius: 0.5rem; background: white; padding: 0.625rem 0.75rem; font-size: 0.875rem; line-height: 1.25rem; color: #183B30; outline: none; transition: border-color 150ms, box-shadow 150ms; }
.form-input::placeholder { color: #9BAAA0; }
.form-input:focus { border-color: #174A3A; box-shadow: 0 0 0 2px rgb(23 74 58 / 10%); }
.form-input:disabled { cursor: not-allowed; background: #F4F8F1; }
</style>
