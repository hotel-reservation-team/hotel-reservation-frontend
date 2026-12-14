// src/composables/useRooms.js
import { computed, ref } from 'vue';
import { roomService } from '../services/roomService';

export const ROOM_STATUSES = ['Available', 'Occupied', 'Cleaning', 'Maintenance'];

export function useRooms() {
  const rooms = ref([]);
  const searchQuery = ref('');
  const selectedStatus = ref('ALL');
  const selectedRoomTypeId = ref('ALL');
  const loading = ref(false);
  const submitting = ref(false);
  const error = ref('');

  async function fetchRooms() {
    loading.value = true;
    error.value = '';
    try {
      rooms.value = await roomService.getAll();
    } catch (err) {
      error.value = err?.message || 'Failed to load rooms.';
    } finally {
      loading.value = false;
    }
  }

  const filteredRooms = computed(() => {
    return rooms.value.filter((room) => {
      const matchesStatus =
        selectedStatus.value === 'ALL' || room.status === selectedStatus.value;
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

  async function createRoom(data) {
    submitting.value = true;
    error.value = '';
    try {
      const created = await roomService.create(data);
      rooms.value = [created, ...rooms.value];
      return true;
    } catch (err) {
      error.value = err?.message || 'Failed to create room.';
      return false;
    } finally {
      submitting.value = false;
    }
  }

  async function updateRoom(id, data) {
    submitting.value = true;
    error.value = '';
    try {
      const updated = await roomService.update(id, data);
      rooms.value = rooms.value.map((r) => (r.id === id ? updated : r));
      return true;
    } catch (err) {
      error.value = err?.message || 'Failed to update room.';
      return false;
    } finally {
      submitting.value = false;
    }
  }

  async function changeRoomStatus(room, nextStatus) {
    if (!room || room.status === nextStatus) return;
    const previousStatus = room.status;
    // Optimistic update for snappy UI, rollback if it fails (ប្តូរ status ភ្លាមលើ UI ហើយត្រឡប់មកដើមវិញបើមានបញ្ហា)
    room.status = nextStatus;
    error.value = '';
    try {
      await roomService.updateStatus(room.id, nextStatus);
    } catch (err) {
      room.status = previousStatus;
      error.value = err?.message || 'Failed to update room status.';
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