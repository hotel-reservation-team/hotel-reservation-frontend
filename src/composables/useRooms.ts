// src/composables/useRooms.js
import { computed, ref } from 'vue';
import { roomService } from '../services/roomService';
import type { Room, RoomPayload, RoomStatus } from '../types/room';

export const ROOM_STATUSES: RoomStatus[] = ['Available', 'Occupied', 'Maintenance'];

export function useRooms() {
  const rooms = ref<Room[]>([]);
  const searchQuery = ref('');
  const selectedStatus = ref<'ALL' | RoomStatus>('ALL');
  const selectedRoomTypeId = ref('ALL');
  const loading = ref(false);
  const submitting = ref(false);
  const error = ref('');

  async function fetchRooms() {
    loading.value = true;
    error.value = '';
    try {
      rooms.value = await roomService.getRooms();
    } catch (err) {
      error.value = err?.message || 'Failed to load rooms.';
    } finally {
      loading.value = false;
    }
  }

  const filteredRooms = computed(() => {
    return rooms.value.filter((room) => {
      const matchesStatus =
        selectedStatus.value === 'ALL' || room.roomStatus === selectedStatus.value;
      const matchesType =
        selectedRoomTypeId.value === 'ALL' ||
        String(room.roomTypeId) === String(selectedRoomTypeId.value);
      const q = searchQuery.value.trim().toLowerCase();
      const matchesSearch =
        !q ||
        room.roomNumber.toLowerCase().includes(q) ||
        (room.roomTypeName || '').toLowerCase().includes(q);

      return matchesStatus && matchesType && matchesSearch;
    });
  });

  async function createRoom(data: RoomPayload) {
    submitting.value = true;
    error.value = '';
    try {
      await roomService.create(data);
      await fetchRooms();
      return true;
    } catch (err) {
      error.value = err?.message || 'Failed to create room.';
      return false;
    } finally {
      submitting.value = false;
    }
  }

  async function updateRoom(id: string, data: RoomPayload) {
    submitting.value = true;
    error.value = '';
    try {
      await roomService.update(id, data);
      await fetchRooms();
      return true;
    } catch (err) {
      error.value = err?.message || 'Failed to update room.';
      return false;
    } finally {
      submitting.value = false;
    }
  }

  async function changeRoomStatus(room: Room, nextStatus: RoomStatus): Promise<void> {
    if (room.roomStatus === nextStatus) return;
    const previousStatus = room.roomStatus;
    room.roomStatus = nextStatus;
    error.value = '';
    try {
      const payload: RoomPayload = {
        roomNumber: room.roomNumber,
        roomTypeId: room.roomTypeId,
        roomTypeName: room.roomTypeName,
        roomTypeCode: room.roomTypeCode,
        floor: room.floor,
        capacity: room.capacity,
        roomStatus: nextStatus,
        housekeepingStatus: room.housekeepingStatus,
        description: room.description,
      };
      await roomService.update(room.id, payload);
      await fetchRooms();
    } catch (err) {
      room.roomStatus = previousStatus;
      error.value = err instanceof Error ? err.message : 'Failed to update room status.';
    }
  }

  async function deleteRoom(id) {
    submitting.value = true;
    error.value = '';
    try {
      await roomService.remove(id);
      rooms.value = rooms.value.filter((r) => r.id !== id);
      return true;
    } catch (err) {
      error.value = err?.message || 'Failed to delete room.';
      return false;
    } finally {
      submitting.value = false;
    }
  }

  return {
    rooms,
    filteredRooms,
    searchQuery,
    selectedStatus,
    selectedRoomTypeId,
    loading,
    submitting,
    error,
    fetchRooms,
    createRoom,
    updateRoom,
    changeRoomStatus,
    deleteRoom,
  };
}