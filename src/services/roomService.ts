// mock room+history+future stays+API swap point
// src/services/roomService.ts
import axios from 'axios';
import type {
  ApiHousekeepingStatus,
  ApiRoomStatus,
  HousekeepingStatus,
  Room,
  RoomApiPayload,
  RoomFilters,
  RoomPage,
  RoomOptionType,
  RoomPayload,
  RoomStatus,
} from '../types/room';
import api from './api'; // Keep ready for when backend endpoints are live

const USE_MOCK = false; // getAll/remove retain mock behavior; room reads, create, and update use the API.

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
    housekeepingStatus: 'Dirty',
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
    housekeepingStatus: 'Cleaning',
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

type ApiRecord = Record<string, unknown>;

function asRecord(value: unknown): ApiRecord {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as ApiRecord)
    : {};
}

function firstValue(...values: unknown[]): unknown {
  return values.find((value) => value !== undefined && value !== null);
}

function textValue(value: unknown, fallback = ''): string {
  return typeof value === 'string' || typeof value === 'number'
    ? String(value)
    : fallback;
}

function numberValue(value: unknown, fallback = 0): number {
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

const ROOM_STATUS_FROM_API: Record<ApiRoomStatus, RoomStatus> = {
  available: 'Available',
  occupied: 'Occupied',
  maintenance: 'Maintenance',
};
const HOUSEKEEPING_STATUS_FROM_API: Record<ApiHousekeepingStatus, HousekeepingStatus> = {
  ready: 'Ready',
  dirty: 'Dirty',
  cleaning: 'Cleaning',
};
const ROOM_STATUS_TO_API: Record<RoomStatus, ApiRoomStatus> = {
  Available: 'available',
  Occupied: 'occupied',
  Maintenance: 'maintenance',
};
const HOUSEKEEPING_STATUS_TO_API: Record<HousekeepingStatus, ApiHousekeepingStatus> = {
  Ready: 'ready',
  Dirty: 'dirty',
  Cleaning: 'cleaning',
};

function normalizeRoom(value: unknown): Room {
  const item = asRecord(value);
  const roomType = asRecord(firstValue(item.room_type, item.roomType));
  const rawStatus = textValue(
    firstValue(item.status, item.room_status, item.roomStatus)
  ).trim().toLowerCase();
  const rawHousekeeping = textValue(
    firstValue(item.housekeeping_status, item.housekeepingStatus)
  ).trim().toLowerCase();
  if (!Object.prototype.hasOwnProperty.call(ROOM_STATUS_FROM_API, rawStatus)) {
    throw new Error('The room response contained an unsupported status value.');
  }
  if (!Object.prototype.hasOwnProperty.call(HOUSEKEEPING_STATUS_FROM_API, rawHousekeeping)) {
    throw new Error('The room response contained an unsupported housekeeping status value.');
  }
  const roomStatus = ROOM_STATUS_FROM_API[rawStatus as ApiRoomStatus];
  const housekeepingStatus =
    HOUSEKEEPING_STATUS_FROM_API[rawHousekeeping as ApiHousekeepingStatus];
  const roomNumber = textValue(
    firstValue(item.room_number, item.roomNumber, item.number),
    'Unknown'
  );
  const id = textValue(firstValue(item.id, item.room_id), roomNumber);

  return {
    id,
    roomNumber,
    roomTypeId: textValue(firstValue(item.room_type_id, item.roomTypeId, roomType.id)),
    roomTypeName: textValue(
      firstValue(item.room_type_name, item.roomTypeName, roomType.name, item.room_type),
      'Unassigned'
    ),
    roomTypeCode: textValue(
      firstValue(item.room_type_code, item.roomTypeCode, roomType.code)
    ),
    floor: numberValue(firstValue(item.floor, item.floor_number)),
    capacity: numberValue(
      firstValue(item.capacity, item.guest_capacity, roomType.capacity)
    ),
    roomStatus,
    housekeepingStatus,
    description: textValue(item.description),
    guestInHouse: textValue(
      firstValue(item.guest_in_house, item.guestInHouse),
      'None'
    ),
    futureAssignedStays: numberValue(
      firstValue(item.future_assigned_stays, item.futureAssignedStays)
    ),
    maintenanceHold: textValue(
      firstValue(item.maintenance_hold, item.maintenanceHold),
      'None'
    ),
    needsCleaningAlert: housekeepingStatus !== 'Ready' && roomStatus === 'Available',
    history: [],
  };
}

function toApiRoomPayload(payload: RoomPayload): RoomApiPayload {
  const roomTypeId = Number(payload.roomTypeId);
  if (!Number.isSafeInteger(roomTypeId) || roomTypeId <= 0) {
    throw new Error('The selected room type must have a valid numeric ID.');
  }
  return {
    room_type_id: roomTypeId,
    room_number: payload.roomNumber,
    floor: payload.floor,
    status: ROOM_STATUS_TO_API[payload.roomStatus],
    housekeeping_status: HOUSEKEEPING_STATUS_TO_API[payload.housekeepingStatus],
    description: payload.description,
  };
}

function normalizeRoomResponse(value: unknown): Room | null {
  const envelope = asRecord(value);
  const resource = asRecord(envelope.data);
  const item = Object.keys(resource).length ? resource : envelope;
  const hasRoomRecord = ['id', 'room_id', 'room_number', 'roomNumber'].some(
    (key) => item[key] !== undefined && item[key] !== null
  );
  return hasRoomRecord ? normalizeRoom(item) : null;
}

function roomRecords(value: unknown): unknown[] {
  if (Array.isArray(value)) return value;
  const envelope = asRecord(value);
  const payload = envelope.data;
  if (Array.isArray(payload)) return payload;
  const page = asRecord(payload);
  if (Array.isArray(page.data)) return page.data;
  if (Array.isArray(envelope.rooms)) return envelope.rooms;
  if (Array.isArray(page.rooms)) return page.rooms;
  throw new Error('The rooms response did not contain a room collection.');
}

function roomRequestError(error: unknown): Error {
  if (!axios.isAxiosError<unknown>(error)) {
    return error instanceof Error ? error : new Error('Failed to load rooms.');
  }

  const status = error.response?.status;
  const messages: Record<number, string> = {
    401: 'Your session has expired. Please sign in again.',
    403: 'You do not have permission to manage rooms.',
    404: 'The rooms endpoint was not found.',
    422: 'Please check the room information and try again.',
    500: 'The server could not complete the room request. Please try again later.',
  };
  const body = asRecord(error.response?.data);
  const serverMessage = textValue(body.message).trim();
  const validationDetails = Object.entries(asRecord(body.errors))
    .flatMap(([field, messages]) =>
      (Array.isArray(messages) ? messages : [messages])
        .map((message) => textValue(message).trim())
        .filter(Boolean)
        .map((message) => field + ': ' + message)
    )
    .join(' ');
  const message =
    (status === undefined
      ? 'Unable to connect to the room service. Please try again.'
      : messages[status] || 'Room request failed (' + status + ').') +
    (serverMessage ? ' ' + serverMessage : '') +
    (validationDetails ? ' ' + validationDetails : '');
  return new Error(message);
}

async function fetchRoomsFromApi(): Promise<Room[]> {
  try {
    const response = await api.get<unknown>('/admin/rooms');
    return roomRecords(response.data).map(normalizeRoom);
  } catch (error) {
    throw roomRequestError(error);
  }
}

function normalizeRoomPage(value: unknown): RoomPage {
  const envelope = asRecord(value);
  const page = Array.isArray(envelope.data) ? envelope : asRecord(envelope.data);
  if (!Array.isArray(page.data)) {
    throw new Error('The rooms response did not contain a paginated room collection.');
  }

  const data = page.data.map(normalizeRoom);
  return {
    data,
    current_page: numberValue(page.current_page, 1),
    last_page: Math.max(1, numberValue(page.last_page, 1)),
    per_page: numberValue(page.per_page, data.length),
    total: numberValue(page.total, data.length),
  };
}

async function fetchRoomPage(filters: RoomFilters = {}): Promise<RoomPage> {
  try {
    const response = await api.get<unknown>('/admin/rooms', { params: filters });
    return normalizeRoomPage(response.data);
  } catch (error) {
    throw roomRequestError(error);
  }
}

export const roomService = {
  async getPage(filters: RoomFilters = {}): Promise<RoomPage> {
    return fetchRoomPage(filters);
  },

  async getRooms(): Promise<Room[]> {
    return fetchRoomsFromApi();
  },

  async getAll(): Promise<Room[]> {
    if (!USE_MOCK) {
      return fetchRoomsFromApi();
    }
    await wait();
    return [...mockRooms];
  },

  async getById(id: string): Promise<Room | null> {
    try {
      const response = await api.get<unknown>(
        '/admin/rooms/' + encodeURIComponent(id)
      );
      return normalizeRoomResponse(response.data);
    } catch (error) {
      throw roomRequestError(error);
    }
  },

  async create(payload: RoomPayload): Promise<Room | null> {
    try {
      const response = await api.post<unknown>(
        '/admin/rooms',
        toApiRoomPayload(payload)
      );
      return normalizeRoomResponse(response.data);
    } catch (error) {
      throw roomRequestError(error);
    }
  },

  async update(id: string, payload: RoomPayload): Promise<Room | null> {
    try {
      const response = await api.put<unknown>(
        '/admin/rooms/' + encodeURIComponent(id),
        toApiRoomPayload(payload)
      );
      return normalizeRoomResponse(response.data);
    } catch (error) {
      throw roomRequestError(error);
    }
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
