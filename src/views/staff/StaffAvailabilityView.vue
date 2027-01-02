<template>
  <div class="mx-auto w-full max-w-[1500px] space-y-5 pb-8 sm:space-y-7">
    <header>
      <p class="text-[11px] font-bold tracking-[0.18em] text-[#6C8C78]">FRONT DESK</p>
      <h1 class="mt-2 text-2xl font-semibold tracking-tight text-[#183B30] sm:text-3xl">
        Room Availability
      </h1>
      <p class="mt-2 text-sm text-[#6B7280]">
        Search rooms against live room and reservation data.
      </p>
    </header>

    <section class="rounded-xl border border-[#DCE6DC] bg-white p-4 shadow-sm sm:p-5">
      <form class="grid gap-4 sm:grid-cols-2 xl:grid-cols-5" @submit.prevent="searchRooms">
        <label class="block text-xs font-semibold text-[#42584B]">
          Check-in Date
          <input v-model="form.checkIn" type="date" :min="today" required class="mt-1.5 h-10 w-full rounded-lg border border-[#DCE6DC] px-3 text-sm font-normal text-[#183B30] outline-none focus:border-[#78A88A] focus:ring-2 focus:ring-[#E6F0E8]" />
          <span v-if="errors.checkIn" class="mt-1 block text-xs text-red-700">{{ errors.checkIn }}</span>
        </label>
        <label class="block text-xs font-semibold text-[#42584B]">
          Check-out Date
          <input v-model="form.checkOut" type="date" :min="form.checkIn || today" required class="mt-1.5 h-10 w-full rounded-lg border border-[#DCE6DC] px-3 text-sm font-normal text-[#183B30] outline-none focus:border-[#78A88A] focus:ring-2 focus:ring-[#E6F0E8]" />
          <span v-if="errors.checkOut" class="mt-1 block text-xs text-red-700">{{ errors.checkOut }}</span>
        </label>
        <label class="block text-xs font-semibold text-[#42584B]">
          Room Type
          <select v-model="form.roomTypeId" class="mt-1.5 h-10 w-full rounded-lg border border-[#DCE6DC] bg-white px-3 text-sm font-normal text-[#183B30] outline-none focus:border-[#78A88A] focus:ring-2 focus:ring-[#E6F0E8]">
            <option value="">Any room type</option>
            <option v-for="type in activeRoomTypes" :key="type.id" :value="type.id">{{ type.name }}</option>
          </select>
        </label>
        <label class="block text-xs font-semibold text-[#42584B]">
          Adults
          <input v-model.number="form.adults" type="number" min="1" step="1" required class="mt-1.5 h-10 w-full rounded-lg border border-[#DCE6DC] px-3 text-sm font-normal text-[#183B30] outline-none focus:border-[#78A88A] focus:ring-2 focus:ring-[#E6F0E8]" />
          <span v-if="errors.adults" class="mt-1 block text-xs text-red-700">{{ errors.adults }}</span>
        </label>
        <label class="block text-xs font-semibold text-[#42584B]">
          Children
          <input v-model.number="form.children" type="number" min="0" step="1" required class="mt-1.5 h-10 w-full rounded-lg border border-[#DCE6DC] px-3 text-sm font-normal text-[#183B30] outline-none focus:border-[#78A88A] focus:ring-2 focus:ring-[#E6F0E8]" />
          <span v-if="errors.children" class="mt-1 block text-xs text-red-700">{{ errors.children }}</span>
        </label>
        <div class="flex items-end sm:col-span-2 xl:col-span-5">
          <button type="submit" :disabled="loading" class="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#174A3A] px-4 text-sm font-semibold text-white hover:bg-[#103F31] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto">
            <Search :size="16" />
            {{ loading ? 'Loading live availability…' : 'Search Availability' }}
          </button>
        </div>
      </form>
    </section>

    <div v-if="loading" class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-label="Loading available rooms" aria-live="polite">
      <div v-for="item in 3" :key="item" class="h-72 animate-pulse rounded-xl border border-[#DCE6DC] bg-white" />
    </div>
    <div v-else-if="error" class="rounded-xl border border-[#F1C9C9] bg-[#FFF5F5] p-4 text-sm text-[#8F2929]" role="alert">
      <p class="font-semibold">Availability could not be verified</p>
      <p class="mt-1">{{ error }}</p>
      <button type="button" class="mt-3 inline-flex items-center gap-2 font-semibold underline" @click="loadAvailabilityData">
        <RefreshCw :size="14" /> Retry
      </button>
    </div>
    <section v-else-if="searched" aria-live="polite">
      <div class="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 class="text-base font-semibold text-[#183B30]">Available rooms</h2>
          <p class="mt-1 text-xs text-[#88948D]">
            {{ formatDate(form.checkIn) }} – {{ formatDate(form.checkOut) }} · {{ form.adults + form.children }} guest(s)
          </p>
        </div>
        <p class="text-sm font-semibold text-[#315B49]">{{ availableRooms.length }} room(s)</p>
      </div>

      <div v-if="!availableRooms.length" class="rounded-xl border border-[#DCE6DC] bg-white px-5 py-12 text-center shadow-sm">
        <BedDouble :size="30" class="mx-auto text-[#9BAAA0]" />
        <h3 class="mt-3 text-sm font-semibold text-[#183B30]">No rooms match these dates</h3>
        <p class="mt-1 text-sm text-[#6B7280]">Try another date range, room type, or guest count.</p>
      </div>

      <div v-else class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <article v-for="item in availableRooms" :key="item.room.id" class="overflow-hidden rounded-xl border border-[#DCE6DC] bg-white shadow-sm">
          <img v-if="item.roomType?.imageUrl" :src="item.roomType.imageUrl" :alt="`${item.roomType.name} room`" class="h-44 w-full object-cover" />
          <div v-else class="flex h-44 items-center justify-center bg-[#EAF2EA] text-[#5D7A68]">
            <BedDouble :size="34" :stroke-width="1.5" />
          </div>
          <div class="space-y-4 p-4 sm:p-5">
            <div class="flex items-start justify-between gap-3">
              <div>
                <h3 class="text-base font-semibold text-[#183B30]">Room {{ item.room.roomNumber }}</h3>
                <p class="mt-1 text-sm text-[#6B7280]">{{ item.roomType?.name || item.room.roomTypeName }}</p>
              </div>
              <span class="shrink-0 rounded-full bg-[#ECF8F0] px-2.5 py-1 text-[11px] font-semibold text-[#16804A]">Available</span>
            </div>
            <dl class="grid grid-cols-2 gap-3 text-sm">
              <div><dt class="text-xs text-[#88948D]">Capacity</dt><dd class="mt-0.5">{{ item.capacity }} guests</dd></div>
              <div><dt class="text-xs text-[#88948D]">Room status</dt><dd class="mt-0.5">{{ item.room.roomStatus }}</dd></div>
              <div class="col-span-2"><dt class="text-xs text-[#88948D]">Nightly rate</dt><dd class="mt-0.5 font-semibold text-[#174A3A]">{{ formatCurrency(item.roomType?.baseRate ?? 0) }} <span class="font-normal text-[#88948D]">/ night</span></dd></div>
            </dl>
            <div class="flex gap-2 border-t border-[#EEF2EE] pt-3">
              <button type="button" class="h-10 flex-1 rounded-lg border border-[#DCE6DC] px-3 text-sm font-semibold text-[#315B49] hover:bg-[#F7F9F6]" @click="openRoomDetails(item)">
                View Details
              </button>
              <button type="button" class="h-10 flex-1 rounded-lg bg-[#174A3A] px-3 text-sm font-semibold text-white hover:bg-[#103F31]" @click="continueToReservation(item.room)">
                Select Room
              </button>
            </div>
          </div>
        </article>
      </div>
    </section>

    <p v-else class="rounded-xl border border-dashed border-[#C9D9CD] bg-white/70 px-5 py-10 text-center text-sm text-[#6B7280]">
      Enter dates and guest count to check rooms against current reservations.
    </p>

    <div v-if="selectedRoom" class="fixed inset-0 z-50 flex items-center justify-center bg-[#103F31]/45 p-4" @click.self="selectedRoom = null">
      <section role="dialog" aria-modal="true" aria-labelledby="room-detail-title" class="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-xl">
        <img v-if="selectedRoom.roomType?.imageUrl" :src="selectedRoom.roomType.imageUrl" :alt="`${selectedRoom.roomType.name} room`" class="h-52 w-full object-cover" />
        <div v-else class="flex h-40 items-center justify-center bg-[#EAF2EA] text-[#5D7A68]"><BedDouble :size="34" /></div>
        <div class="space-y-4 p-5 sm:p-6">
          <div class="flex items-start justify-between gap-3">
            <div><h2 id="room-detail-title" class="text-xl font-semibold text-[#183B30]">Room {{ selectedRoom.room.roomNumber }}</h2><p class="mt-1 text-sm text-[#6B7280]">{{ selectedRoom.roomType?.name || selectedRoom.room.roomTypeName }}</p></div>
            <button type="button" class="rounded-lg px-3 py-2 text-sm text-[#6B7280] hover:bg-[#F2F6F2]" @click="selectedRoom = null">Close</button>
          </div>
          <p class="text-sm leading-6 text-[#52645A]">{{ selectedRoom.room.description || 'Room details were not provided by the room API.' }}</p>
          <dl class="grid grid-cols-2 gap-3 text-sm"><div><dt class="text-xs text-[#88948D]">Capacity</dt><dd class="mt-1">{{ selectedRoom.capacity }} guests</dd></div><div><dt class="text-xs text-[#88948D]">Nightly rate</dt><dd class="mt-1 font-semibold">{{ formatCurrency(selectedRoom.roomType?.baseRate ?? 0) }}</dd></div><div><dt class="text-xs text-[#88948D]">Room status</dt><dd class="mt-1">{{ selectedRoom.room.roomStatus }}</dd></div><div><dt class="text-xs text-[#88948D]">Housekeeping</dt><dd class="mt-1">{{ selectedRoom.room.housekeepingStatus }}</dd></div></dl>
          <button type="button" class="h-10 w-full rounded-lg bg-[#174A3A] px-4 text-sm font-semibold text-white hover:bg-[#103F31]" @click="continueToReservation(selectedRoom.room)">Continue to Reservation</button>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { BedDouble, RefreshCw, Search } from 'lucide-vue-next';
import { roomService } from '../../services/roomService';
import { roomTypeService } from '../../services/roomTypeService';
import { reservationService } from '../../services/reservationService';
import type { Room } from '../../types/room';
import type { RoomType } from '../../types/roomType';
import type { Reservation } from '../../types/reservation';
import { formatCurrency } from '../../utils/reservationFormat';

interface RoomResult {
  room: Room;
  roomType?: RoomType;
  capacity: number;
}

const router = useRouter();
const rooms = ref<Room[]>([]);
const roomTypes = ref<RoomType[]>([]);
const reservations = ref<Reservation[]>([]);
const loading = ref(false);
const error = ref('');
const searched = ref(false);
const selectedRoom = ref<RoomResult | null>(null);
const errors = reactive<Record<string, string>>({});
const today = localDate(new Date());
const form = reactive({ checkIn: '', checkOut: '', roomTypeId: '', adults: 1, children: 0 });

const activeRoomTypes = computed(() => roomTypes.value.filter((type) => type.status === 'Active'));

const availableRooms = computed<RoomResult[]>(() => {
  if (!searched.value) return [];
  const guests = form.adults + form.children;

  return rooms.value.flatMap((room) => {
    if (room.roomStatus === 'Maintenance') return [];
    if (room.housekeepingStatus !== 'Ready') return [];

    const roomType = activeRoomTypes.value.find((type) => type.id === room.roomTypeId);
    if (!roomType) return [];
    if (form.roomTypeId && room.roomTypeId !== form.roomTypeId) return [];

    const capacity = room.capacity || roomType.capacity;
    if (capacity > 0 && capacity < guests) return [];

    const matchingReservations = reservations.value.filter((reservation) => roomMatches(room, reservation));
    const blockedByReservation = matchingReservations.some((reservation) =>
      blocksAvailability(reservation) && datesOverlap(
        form.checkIn,
        form.checkOut,
        reservation.checkIn,
        reservation.checkOut
      )
    );
    if (blockedByReservation) return [];

    if (room.roomStatus === 'Occupied') {
      const currentStay = matchingReservations.find((reservation) => reservation.status === 'checked_in');
      if (!currentStay || !currentStay.checkOut || currentStay.checkOut > form.checkIn) return [];
    }

    return [{ room, roomType, capacity }];
  });
});

function localDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function roomMatches(room: Room, reservation: Reservation): boolean {
  return (reservation.roomId && reservation.roomId === room.id)
    || (reservation.roomNumber && reservation.roomNumber === room.roomNumber);
}

function blocksAvailability(reservation: Reservation): boolean {
  return ['pending', 'confirmed', 'checked_in'].includes(reservation.status);
}

function datesOverlap(start: string, end: string, otherStart: string, otherEnd: string): boolean {
  return Boolean(otherStart && otherEnd && start < otherEnd && otherStart < end);
}

function validate(): boolean {
  Object.keys(errors).forEach((key) => delete errors[key]);
  if (!form.checkIn) errors.checkIn = 'Choose a check-in date.';
  else if (form.checkIn < today) errors.checkIn = 'Check-in cannot be in the past.';
  if (!form.checkOut) errors.checkOut = 'Choose a check-out date.';
  else if (form.checkIn && form.checkOut <= form.checkIn) {
    errors.checkOut = 'Check-out must be after check-in.';
  }
  if (!Number.isInteger(form.adults) || form.adults < 1) {
    errors.adults = 'At least one adult is required.';
  }
  if (!Number.isInteger(form.children) || form.children < 0) {
    errors.children = 'Children must be zero or more.';
  }
  return Object.keys(errors).length === 0;
}

async function loadAllRooms(): Promise<Room[]> {
  const firstPage = await roomService.getPage({ page: 1, per_page: 100 });
  const pages = await Promise.all(Array.from(
    { length: Math.max(0, firstPage.last_page - 1) },
    (_, index) => roomService.getPage({ page: index + 2, per_page: 100 })
  ));
  return [firstPage, ...pages].flatMap((page) => page.data);
}

async function loadAllRoomTypes(): Promise<RoomType[]> {
  const firstPage = await roomTypeService.getPage({ page: 1, per_page: 100, status: 'active' });
  const pages = await Promise.all(Array.from(
    { length: Math.max(0, firstPage.last_page - 1) },
    (_, index) => roomTypeService.getPage({ page: index + 2, per_page: 100, status: 'active' })
  ));
  return [firstPage, ...pages].flatMap((page) => page.data);
}

async function loadAllReservations(): Promise<Reservation[]> {
  const firstPage = await reservationService.list({ page: 1, per_page: 100 });
  const pages = await Promise.all(Array.from(
    { length: Math.max(0, firstPage.meta.lastPage - 1) },
    (_, index) => reservationService.list({ page: index + 2, per_page: 100 })
  ));
  return [firstPage, ...pages].flatMap((page) => page.data);
}

async function loadAvailabilityData(): Promise<void> {
  loading.value = true;
  error.value = '';
  try {
    const [roomData, typeData, reservationData] = await Promise.all([
      loadAllRooms(),
      loadAllRoomTypes(),
      loadAllReservations(),
    ]);
    rooms.value = roomData;
    roomTypes.value = typeData;
    reservations.value = reservationData;
  } catch (loadError) {
    error.value = loadError instanceof Error
      ? loadError.message
      : 'Could not load room and reservation data.';
  } finally {
    loading.value = false;
  }
}

async function searchRooms(): Promise<void> {
  if (!validate()) return;
  searched.value = true;
  selectedRoom.value = null;
  await loadAvailabilityData();
}

function formatDate(value: string): string {
  const date = new Date(`${value}T12:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(date);
}

function openRoomDetails(item: RoomResult): void {
  selectedRoom.value = item;
}

function continueToReservation(room: Room): void {
  void router.push({
    path: '/staff/reservations/new',
    query: {
      roomId: room.id,
      availabilityRoom: room.id,
      checkIn: form.checkIn,
      checkOut: form.checkOut,
      adults: String(form.adults),
      children: String(form.children),
    },
  });
}

onMounted(() => void loadAvailabilityData());
</script>
