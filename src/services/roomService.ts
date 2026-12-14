// mock room+history+future stays+API swap point
// src/services/roomService.ts
import type { Room, RoomOptionType, RoomPayload } from '../types/room';
import api from './api'; // Keep ready for when backend endpoints are live

const USE_MOCK = true; // Set to false when connecting real backend APIs

export const ROOM_TYPE_OPTIONS: RoomOptionType[] = [
  { id: 'rt-1', name: 'Deluxe King', code: 'DLK', defaultCapacity: 2 },
  { id: 'rt-2', name: 'Riverside Twin', code: 'RVT', defaultCapacity: 2 },
  { id: 'rt-3', name: 'Riverside Suite', code: 'RVS', defaultCapacity: 4 },
];

export const FLOOR_OPTIONS: number[] = [1, 2, 3, 4];
export const CAPACITY_OPTIONS: number[] = [1, 2, 3, 4, 6];

// Module-level mock state so edits/creates/deletes persist during frontend testing
let mockRooms: Room[] = [
  {
    id: 'rm-201',
    roomNumber: '201',
    roomTypeId: 'rt-1',
    roomTypeName: 'Deluxe King',
    roomTypeCode: 'DLK',
    floor: 2,
    capacity: 2,
    roomStatus: 'Available',
    housekeepingStatus: 'Ready',
    description: 'Bright king room on level 2.',
    guestInHouse: 'None',
    futureAssignedStays: 0,
    maintenanceHold: 'None',
    history: [
      {
        id: 'h-201-1',
        title: 'Housekeeping inspection complete',
        timestamp: '3 Dec 2026 · 09:10',
        badgeText: 'Ready',
        eventType: 'check',
      },
    ],
  },
  {
    id: 'rm-203',
    roomNumber: '203',
    roomTypeId: 'rt-1',
    roomTypeName: 'Deluxe King',
    roomTypeCode: 'DLK',
    floor: 2,
    capacity: 2,
    roomStatus: 'Available',
    housekeepingStatus: 'Ready',
    description: 'Courtyard-facing king room.',
    guestInHouse: 'None',
    futureAssignedStays: 0,
    maintenanceHold: 'None',
    history: [
      {
        id: 'h-203-1',
        title: 'Housekeeping inspection complete',
        timestamp: '3 Dec 2026 · 09:18',
        badgeText: 'Ready',
        eventType: 'check',
      },
      {
        id: 'h-203-2',
        title: 'Previous guest checked out',
        timestamp: '3 Dec 2026 · 08:31',
        badgeText: 'Checked out',
        eventType: 'checkout',
      },
    ],
  },
  {
    id: 'rm-204',
    roomNumber: '204',
    roomTypeId: 'rt-2',
    roomTypeName: 'Riverside Twin',
    roomTypeCode: 'RVT',
    floor: 2,
    capacity: 2,
    roomStatus: 'Occupied',
    housekeepingStatus: 'Ready',
    description: 'Twin room overlooking the riverside walkway.',
    guestInHouse: 'Sophea Chan',
    futureAssignedStays: 1,
    maintenanceHold: 'None',
    history: [
      {
        id: 'h-204-1',
        title: 'Guest checked in',
        timestamp: '2 Dec 2026 · 14:05',
        badgeText: 'Checked in',
        eventType: 'check',
      },
    ],
  },
  {
    id: 'rm-207',
    roomNumber: '207',
    roomTypeId: 'rt-1',
    roomTypeName: 'Deluxe King',
    roomTypeCode: 'DLK',
    floor: 2,
    capacity: 2,
    roomStatus: 'Available',
    housekeepingStatus: 'Cleaning needed',
    description: 'Vacant king room awaiting housekeeping before assignment.',
    guestInHouse: 'None',
    futureAssignedStays: 0,
    maintenanceHold: 'None',
    needsCleaningAlert: true,
    history: [
      {
        id: 'h-207-1',
        title: 'Previous guest checked out',
        timestamp: '3 Dec 2026 · 10:15',
        badgeText: 'Checked out',
        eventType: 'checkout',
      },
    ],
  },
  {
    id: 'rm-302',
    roomNumber: '302',
    roomTypeId: 'rt-3',
    roomTypeName: 'Riverside Suite',
    roomTypeCode: 'RVS',
    floor: 3,
    capacity: 4,
    roomStatus: 'Maintenance',
    housekeepingStatus: 'Deep clean',
    description: 'Suite undergoing AC servicing and deep cleaning.',
    guestInHouse: 'None',
    futureAssignedStays: 0,
    maintenanceHold: 'AC filter & valve service',
    history: [
      {
        id: 'h-302-1',
        title: 'Placed on maintenance hold',
        timestamp: '1 Dec 2026 · 11:20',
        badgeText: 'Maintenance',
        eventType: 'maintenance',
      },
    ],
  },
  {
    id: 'rm-401',
    roomNumber: '401',
    roomTypeId: 'rt-3',
    roomTypeName: 'Riverside Suite',
    roomTypeCode: 'RVS',
    floor: 4,
    capacity: 4,
    roomStatus: 'Occupied',
    housekeepingStatus: 'Ready',
    description: 'Top-floor river-view suite with private balcony.',
    guestInHouse: 'Dara Meas',
    futureAssignedStays: 2,
    maintenanceHold: 'None',
    history: [
      {
        id: 'h-401-1',
        title: 'Guest checked in',
        timestamp: '2 Dec 2026 · 15:40',
        badgeText: 'Checked in',
        eventType: 'check',
      },
    ],
  },
];

const wait = (ms = 250): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

export const roomService = {
  async getAll(): Promise<Room[]> {
    if (!USE_MOCK) {
      const { data } = await api.get<Room[]>('/rooms');
      return data;
    }
    await wait();
    return [...mockRooms];
  },

  async getById(id: string): Promise<Room | null> {
    if (!USE_MOCK) {
      const { data } = await api.get<Room>(`/rooms/${id}`);
      return data;
    }
    await wait();
    return mockRooms.find((r) => r.id === id || r.roomNumber === id) ?? null;
  },

  async create(payload: RoomPayload): Promise<Room> {
    if (!USE_MOCK) {
      const { data } = await api.post<Room>('/rooms', payload);
      return data;
    }
    await wait();
    const created: Room = {
      id: `rm-${Date.now()}`,
      ...payload,
      guestInHouse: payload.roomStatus === 'Occupied' ? 'Assigned Guest' : 'None',
      futureAssignedStays: 0,
      maintenanceHold:
        payload.roomStatus === 'Maintenance' ? 'Initial maintenance check' : 'None',
      needsCleaningAlert:
        payload.roomStatus === 'Available' &&
        payload.housekeepingStatus !== 'Ready',
      history: [
        {
          id: `h-${Date.now()}`,
          title: 'Room added to property inventory',
          timestamp: 'Just now',
          badgeText: payload.housekeepingStatus,
          eventType: 'check',
        },
      ],
    };
    mockRooms = [created, ...mockRooms];
    return created;
  },

  async update(id: string, payload: RoomPayload): Promise<Room> {
    if (!USE_MOCK) {
      const { data } = await api.put<Room>(`/rooms/${id}`, payload);
      return data;
    }
    await wait();
    const index = mockRooms.findIndex((r) => r.id === id);
    if (index === -1) {
      throw new Error('Room not found.');
    }
    const existing = mockRooms[index];
    const updated: Room = {
      ...existing,
      ...payload,
      guestInHouse:
        payload.roomStatus === 'Occupied'
          ? existing.guestInHouse === 'None'
            ? 'Assigned Guest'
            : existing.guestInHouse
          : 'None',
      maintenanceHold:
        payload.roomStatus === 'Maintenance'
          ? existing.maintenanceHold === 'None'
            ? 'Maintenance hold active'
            : existing.maintenanceHold
          : 'None',
      needsCleaningAlert:
        payload.roomStatus === 'Available' &&
        payload.housekeepingStatus !== 'Ready',
      history: [
        {
          id: `h-${Date.now()}`,
          title: 'Room record updated',
          timestamp: 'Just now',
          badgeText: payload.housekeepingStatus,
          eventType: 'check',
        },
        ...existing.history,
      ],
    };
    mockRooms[index] = updated;
    return updated;
  },

  async remove(id: string): Promise<void> {
    if (!USE_MOCK) {
      await api.delete(`/rooms/${id}`);
      return;
    }
    await wait();
    const target = mockRooms.find((r) => r.id === id);
    if (target && target.futureAssignedStays > 0) {
      throw new Error('Cannot delete a room with future assigned stays.');
    }
    mockRooms = mockRooms.filter((r) => r.id !== id);
  },
};