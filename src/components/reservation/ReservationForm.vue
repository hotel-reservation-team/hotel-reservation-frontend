<script setup lang="ts">
import { computed, defineComponent, h, onMounted, reactive, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import {
  AlertCircle,
  BedDouble,
  CalendarDays,
  LoaderCircle,
  UserRound,
} from 'lucide-vue-next';
import { roomService } from '../../services/roomService';
import { roomTypeService } from '../../services/roomTypeService';
import type { Reservation, ReservationFormValues } from '../../types/reservation';
import type { Room } from '../../types/room';
import type { RoomType } from '../../types/roomType';
import { formatCurrency } from '../../utils/reservationFormat';
import ReservationPriceSummary from './ReservationPriceSummary.vue';

const route = useRoute();

function queryText(key: string): string {
  const value = route.query[key];
  return typeof value === 'string' ? value : '';
}

function queryNumber(key: string, fallback: number): number {
  const value = Number(queryText(key));
  return Number.isInteger(value) && value >= 0 ? value : fallback;
}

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
          fieldProps.label
        ),
        slots.default?.(),
        fieldProps.error
          ? h(
              'p',
              { class: 'mt-1.5 text-xs text-[#B42323]', role: 'alert' },
              fieldProps.error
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
    serverErrors?: Record<string, string[]>;
  }>(),
  {
    submitting: false,
    submitLabel: 'Create Reservation',
    serverErrors: () => ({}),
  }
);

const emit = defineEmits<{
  submit: [values: ReservationFormValues];
  cancel: [];
}>();

const loading = ref(true);
const loadError = ref('');
const rooms = ref<Room[]>([]);
const roomTypes = ref<RoomType[]>([]);
const errors = reactive<Record<string, string>>({});
const now = new Date();
const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

const form = reactive({
  guestName: props.reservation?.guestName ?? '',
  email: props.reservation?.email ?? '',
  phone: props.reservation?.phone ?? '',
  checkIn: props.reservation?.checkIn ?? queryText('checkIn'),
  checkOut: props.reservation?.checkOut ?? queryText('checkOut'),
  adults: props.reservation?.adults ?? Math.max(1, queryNumber('adults', 1)),
  children: props.reservation?.children ?? queryNumber('children', 0),
  roomTypeId: '',
  roomId: props.reservation?.roomId ?? queryText('roomId'),
  specialRequests: props.reservation?.specialRequests ?? '',
});

const API_FIELD_MAP: Record<string, string> = {
  guest_name: 'guestName',
  guest_email: 'email',
  guest_phone: 'phone',
  check_in_date: 'checkIn',
  check_out_date: 'checkOut',
  adults: 'adults',
  children: 'children',
  room_id: 'roomId',
  special_requests: 'specialRequests',
};

watch(
  () => props.serverErrors,
  (next) => {
    for (const [apiField, formField] of Object.entries(API_FIELD_MAP)) {
      const messages = next?.[apiField];
      if (messages?.length) {
        errors[formField] = messages[0];
      }
    }
  },
  { deep: true }
);

onMounted(async () => {
  loading.value = true;
  loadError.value = '';
  try {
    const [roomData, typeData] = await Promise.all([
      roomService.getRooms(),
      roomTypeService.getAll(),
    ]);
    rooms.value = roomData;
    roomTypes.value = typeData;

    const availabilityRoomId = queryText('availabilityRoom');
    const availabilityRoom = roomData.find(
      (room) => String(room.id) === availabilityRoomId
    );
    if (availabilityRoom) {
      form.roomTypeId = availabilityRoom.roomTypeId;
      form.roomId = String(availabilityRoom.id);
    }

    if (props.reservation) {
      const currentRoom = roomData.find(
        (room) =>
          (props.reservation?.roomId && String(room.id) === String(props.reservation.roomId)) ||
          room.roomNumber === props.reservation?.roomNumber
      );
      if (currentRoom) {
        form.roomTypeId = currentRoom.roomTypeId;
        form.roomId = String(currentRoom.id);
      } else {
        const existingName = props.reservation.roomType.toLowerCase();
        const matchedType = typeData.find(
          (type) =>
            existingName &&
            (existingName.includes(type.name.toLowerCase()) ||
              type.name.toLowerCase().includes(existingName))
        );
        form.roomTypeId = matchedType?.id ?? 'legacy';
      }
    }
  } catch (error) {
    loadError.value =
      error instanceof Error
        ? error.message
        : 'Could not load room choices. Please try again.';
  } finally {
    loading.value = false;
  }
});

const selectedRoomType = computed(() =>
  roomTypes.value.find((type) => type.id === form.roomTypeId)
);

const nights = computed(() => {
  if (!form.checkIn || !form.checkOut) return 0;
  const checkIn = Date.parse(`${form.checkIn}T00:00:00Z`);
  const checkOut = Date.parse(`${form.checkOut}T00:00:00Z`);
  if (Number.isNaN(checkIn) || Number.isNaN(checkOut)) return 0;
  return Math.max(0, Math.round((checkOut - checkIn) / 86_400_000));
});

const displayNightlyRate = computed(
  () => selectedRoomType.value?.baseRate ?? props.reservation?.nightlyRate
);

const availableRooms = computed(() =>
  rooms.value.filter((room) => {
    if (form.roomTypeId === 'legacy') return false;
    if (room.roomTypeId !== form.roomTypeId) return false;

    const isCurrentRoom =
      props.reservation !== undefined &&
      ((props.reservation.roomId && String(room.id) === String(props.reservation.roomId)) ||
        room.roomNumber === props.reservation.roomNumber);
    const isSelectedFromAvailability =
      Boolean(queryText('availabilityRoom')) &&
      String(room.id) === queryText('availabilityRoom');

    if (
      (room.roomStatus !== 'Available' || room.housekeepingStatus !== 'Ready') &&
      !isCurrentRoom &&
      !isSelectedFromAvailability
    ) {
      return false;
    }

    const totalGuests = (Number(form.adults) || 0) + (Number(form.children) || 0);
    if (room.capacity > 0 && room.capacity < totalGuests && !isCurrentRoom) {
      return false;
    }

    return true;
  })
);

watch(availableRooms, (choices) => {
  if (form.roomTypeId === 'legacy') return;
  const stillValid = choices.some((room) => String(room.id) === String(form.roomId));
  if (form.roomId && !stillValid) {
    form.roomId = '';
  }
});

watch(
  () => form.checkIn,
  (value) => {
    if (value && form.checkOut && form.checkOut <= value) {
      form.checkOut = '';
    }
  }
);

function isIsoDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function validate(): boolean {
  Object.keys(errors).forEach((key) => delete errors[key]);

  if (!form.guestName.trim()) {
    errors.guestName = 'Enter the guest’s full name.';
  }
  if (!form.email.trim()) {
    errors.email = 'Enter an email address.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }
  if (!form.phone.trim()) {
    errors.phone = 'Enter a phone number.';
  } else if (!/^\+?[0-9()\s.-]{7,20}$/.test(form.phone.trim())) {
    errors.phone = 'Enter a valid phone number.';
  }
  if (!form.checkIn || !isIsoDate(form.checkIn)) {
    errors.checkIn = 'Choose a valid check-in date (YYYY-MM-DD).';
  } else if (!props.reservation && form.checkIn < today) {
    errors.checkIn = 'Check-in cannot be in the past.';
  }
  if (!form.checkOut || !isIsoDate(form.checkOut)) {
    errors.checkOut = 'Choose a valid check-out date (YYYY-MM-DD).';
  } else if (form.checkIn && form.checkOut <= form.checkIn) {
    errors.checkOut = 'Check-out must be later than check-in.';
  }

  const adults = Number(form.adults);
  if (!Number.isInteger(adults) || adults < 1) {
    errors.adults = 'At least one adult is required.';
  }

  const children = form.children === ('' as unknown as number) || form.children === null
    ? 0
    : Number(form.children);
  if (!Number.isInteger(children) || children < 0) {
    errors.children = 'Children must be zero or more.';
  }

  if (!form.roomTypeId) {
    errors.roomTypeId = 'Choose a room type.';
  }
  const numericRoomId = Number(form.roomId);
  if (!form.roomId || !Number.isSafeInteger(numericRoomId) || numericRoomId <= 0) {
    errors.roomId = 'Choose an available room.';
  }

  return Object.keys(errors).length === 0;
}

function submit(): void {
  if (loading.value || props.submitting) return;
  if (!validate()) return;

  const normalizedChildren =
    form.children === ('' as unknown as number) || form.children === null
      ? 0
      : Math.max(0, Math.trunc(Number(form.children) || 0));

  emit('submit', {
    roomId: String(Number(form.roomId)),
    guestName: form.guestName.trim(),
    email: form.email.trim(),
    phone: form.phone.trim(),
    checkIn: form.checkIn,
    checkOut: form.checkOut,
    adults: Math.trunc(Number(form.adults)),
    children: normalizedChildren,
    specialRequests: form.specialRequests.trim(),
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
              placeholder="012345678"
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
            <p class="text-xs text-[#88948D]">Room availability is verified by the server when saving.</p>
          </div>
        </div>
        <div class="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="Room type" id="roomType" :error="errors.roomTypeId">
            <select id="roomType" v-model="form.roomTypeId" class="form-input">
              <option value="">Select a room type</option>
              <option v-if="props.reservation && form.roomTypeId === 'legacy'" value="legacy">
                Current type: {{ props.reservation.roomType }}
              </option>
              <option v-for="type in roomTypes" :key="type.id" :value="type.id">
                {{ type.name }} · {{ formatCurrency(type.baseRate) }} / night
              </option>
            </select>
          </Field>
          <Field label="Room" id="roomId" :error="errors.roomId">
            <select
              id="roomId"
              v-model="form.roomId"
              class="form-input"
              :disabled="!form.roomTypeId"
            >
              <option value="">
                {{ form.roomTypeId ? 'Select a room' : 'Choose a room type first' }}
              </option>
              <option
                v-if="props.reservation && form.roomTypeId === 'legacy'"
                :value="props.reservation.roomId"
              >
                Current room {{ props.reservation.roomNumber }}
              </option>
              <option v-for="room in availableRooms" :key="room.id" :value="String(room.id)">
                Room {{ room.roomNumber }} · {{ room.roomTypeName }}
              </option>
            </select>
          </Field>
          <p
            v-if="form.roomTypeId && form.roomTypeId !== 'legacy' && availableRooms.length === 0"
            class="text-xs text-[#B45309] sm:col-span-2"
          >
            No available, ready rooms of this type match the guest count.
          </p>
        </div>
      </section>

      <section
        class="rounded-xl border border-[#E3EBE5] bg-white p-4 shadow-[0_4px_16px_rgba(24,59,48,0.035)] sm:p-6"
      >
        <h2 class="text-base font-semibold text-[#183B30]">Additional Information</h2>
        <p class="mt-0.5 text-xs text-[#88948D]">Optional details for the hotel team.</p>
        <Field label="Special requests" id="specialRequests" :error="errors.specialRequests" class="mt-4">
          <textarea
            id="specialRequests"
            v-model="form.specialRequests"
            rows="3"
            maxlength="1000"
            placeholder="Add special requests or notes"
            class="form-input resize-y"
          />
        </Field>
      </section>
    </div>

    <div class="min-w-0 space-y-4">
      <ReservationPriceSummary
        :nights="nights"
        :nightly-rate="displayNightlyRate"
        :reservation="props.reservation"
      />
      <div
        v-if="Object.keys(errors).length"
        class="flex items-start gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs text-[#991B1B]"
        role="alert"
      >
        <AlertCircle :size="15" class="mt-0.5 shrink-0" />
        <span>Please review the highlighted fields before continuing.</span>
      </div>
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
          :disabled="submitting"
          class="min-h-14 w-full rounded-lg border border-[#DCE6DC] bg-white px-6 py-4 text-base font-semibold text-[#183B30] hover:bg-[#F4F8F1] disabled:opacity-60"
          @click="$emit('cancel')"
        >
          Cancel
        </button>
      </div>
    </div>
  </form>
</template>

<style scoped>
.form-input {
  width: 100%;
  border: 1px solid #dce6dc;
  border-radius: 0.5rem;
  background: white;
  padding: 0.625rem 0.75rem;
  font-size: 0.875rem;
  line-height: 1.25rem;
  color: #183b30;
  outline: none;
  transition: border-color 150ms, box-shadow 150ms;
}
.form-input::placeholder {
  color: #9baaa0;
}
.form-input:focus {
  border-color: #174a3a;
  box-shadow: 0 0 0 2px rgb(23 74 58 / 10%);
}
.form-input:disabled {
  cursor: not-allowed;
  background: #f4f8f1;
}
</style>
