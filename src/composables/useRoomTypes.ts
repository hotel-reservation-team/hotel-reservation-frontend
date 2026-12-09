// Shared reactive state: items, loading, error, CRUD actions
// src/composables/useRoomTypes.js
import { ref, computed } from 'vue';
import { roomTypeService } from '../services/roomTypeService';

export function useRoomTypes() {
  const roomTypes = ref([]);
  const loading = ref(false);
  const submitting = ref(false);
  const error = ref(null);

  const searchQuery = ref('');
  const selectedCapacity = ref('ALL'); // 'ALL' | '2' | '4'

  const filteredRoomTypes = computed(() => {
    return roomTypes.value.filter((item) => {
      const q = searchQuery.value.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q);

      const matchesCapacity =
        selectedCapacity.value === 'ALL' ||
        Number(item.capacity) === Number(selectedCapacity.value);

      return matchesSearch && matchesCapacity;
    });
  });

  const capacityOptions = computed(() => {
    const unique = [...new Set(roomTypes.value.map((r) => Number(r.capacity)))].sort(
      (a, b) => a - b
    );
    return unique;
  });

  async function fetchRoomTypes() {
    loading.value = true;
    error.value = null;
    try {
      roomTypes.value = await roomTypeService.getAll();
    } catch (err) {
      error.value = err.message || 'Something went wrong while fetching room types.';
    } finally {
      loading.value = false;
    }
  }

  async function createRoomType(payload) {
    submitting.value = true;
    error.value = null;
    try {
      const created = await roomTypeService.create(payload);
      roomTypes.value.unshift(created);
      return true;
    } catch (err) {
      error.value = err.message || 'Failed to create room type.';
      return false;
    } finally {
      submitting.value = false;
    }
  }

  async function updateRoomType(id, payload) {
    submitting.value = true;
    error.value = null;
    try {
      const updated = await roomTypeService.update(id, payload);
      const idx = roomTypes.value.findIndex((r) => r.id === id);
      if (idx !== -1) roomTypes.value[idx] = updated;
      return true;
    } catch (err) {
      error.value = err.message || 'Failed to update room type.';
      return false;
    } finally {
      submitting.value = false;
    }
  }

  async function deleteRoomType(id) {
    submitting.value = true;
    error.value = null;
    try {
      await roomTypeService.remove(id);
      roomTypes.value = roomTypes.value.filter((r) => r.id !== id);
      return true;
    } catch (err) {
      error.value = err.message || 'Failed to delete room type.';
      return false;
    } finally {
      submitting.value = false;
    }
  }

  function canDeleteRoomType(item) {
    return (item.roomsCount ?? 0) === 0 && (item.reservationsCount ?? 0) === 0;
  }

  return {
    roomTypes,
    filteredRoomTypes,
    capacityOptions,
    searchQuery,
    selectedCapacity,
    loading,
    submitting,
    error,
    fetchRoomTypes,
    createRoomType,
    updateRoomType,
    deleteRoomType,
    canDeleteRoomType,
  };
}