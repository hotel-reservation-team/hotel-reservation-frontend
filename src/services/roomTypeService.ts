// src/services/roomTypeService.ts
import type { RoomType, RoomTypePayload } from '../types/roomType';

const USE_MOCK = true; // Flip to false when backend APIs are ready
const API_BASE = '/api/room-types';

let mockRoomTypes: RoomType[] = [
  {
    id: 'rt-1',
    name: 'Deluxe King',
    code: 'DLK',
    description: 'A courtyard-facing king room with a quiet work nook.',
    facilities: ['King bed', 'Wi-Fi', 'Work desk', 'Walk-in shower'],
    capacity: 2,
    roomsCount: 24,
    reservationsCount: 5,
    baseRate: 120,
    status: 'Active',
    imageUrl: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800&auto=format&fit=crop',
  },
  {
    id: 'rt-2',
    name: 'Riverside Twin',
    code: 'RVT',
    description: 'A river-view room with two separate twin beds.',
    facilities: ['Twin beds', 'Wi-Fi', 'River view', 'Mini fridge'],
    capacity: 2,
    roomsCount: 15,
    reservationsCount: 2,
    baseRate: 105,
    status: 'Active',
    imageUrl: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&auto=format&fit=crop',
  },
  {
    id: 'rt-3',
    name: 'Riverside Suite',
    code: 'RVS',
    description: 'A spacious suite with a separate lounge overlooking the river.',
    facilities: ['King bed', 'Sofa bed', 'Balcony', 'Soaking tub'],
    capacity: 4,
    roomsCount: 8,
    reservationsCount: 1,
    baseRate: 185,
    status: 'Active',
    imageUrl: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&auto=format&fit=crop',
  },
  {
    id: 'rt-4',
    name: 'Garden Studio',
    code: 'GST',
    description: 'Compact ground-floor studio surrounded by tropical greenery.',
    facilities: ['Queen bed', 'Wi-Fi', 'Garden view'],
    capacity: 2,
    roomsCount: 0,
    reservationsCount: 0,
    baseRate: 85,
    status: 'Draft',
    imageUrl: '',
  },
];

const delay = (ms = 250): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

export const roomTypeService = {
  async getAll(): Promise<RoomType[]> {
    if (USE_MOCK) {
      await delay();
      return structuredClone(mockRoomTypes);
    }
    const res = await fetch(API_BASE);
    if (!res.ok) throw new Error('Failed to load room types');
    return res.json();
  },

  async getById(id: string): Promise<RoomType> {
    if (USE_MOCK) {
      await delay();
      const found = mockRoomTypes.find((item) => item.id === id);
      if (!found) throw new Error('Room type not found');
      return structuredClone(found);
    }
    const res = await fetch(`${API_BASE}/${id}`);
    if (!res.ok) throw new Error('Failed to load room type details');
    return res.json();
  },

  async create(payload: RoomTypePayload): Promise<RoomType> {
    if (USE_MOCK) {
      await delay();
      const created: RoomType = {
        ...payload,
        id: `rt-${Date.now()}`,
        roomsCount: 0,
        reservationsCount: 0,
      };
      mockRoomTypes.unshift(created);
      return structuredClone(created);
    }
    const res = await fetch(API_BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Failed to create room type');
    return res.json();
  },

  async update(id: string, payload: RoomTypePayload): Promise<RoomType> {
    if (USE_MOCK) {
      await delay();
      const idx = mockRoomTypes.findIndex((item) => item.id === id);
      if (idx === -1) throw new Error('Room type not found');
      mockRoomTypes[idx] = { ...mockRoomTypes[idx], ...payload };
      return structuredClone(mockRoomTypes[idx]);
    }
    const res = await fetch(`${API_BASE}/${id}`, {
      method: 'PUT', // or PATCH
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Failed to update room type');
    return res.json();
  },

  async remove(id: string): Promise<void> {
    if (USE_MOCK) {
      await delay();
      const target = mockRoomTypes.find((item) => item.id === id);
      if (!target) throw new Error('Room type not found');
      if (target.roomsCount > 0 || target.reservationsCount > 0) {
        throw new Error('Cannot delete a room type with assigned rooms or reservations.');
      }
      mockRoomTypes = mockRoomTypes.filter((item) => item.id !== id);
      return;
    }
    const res = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete room type');
  },
};