// Typescript types, statuses, payloads & filters// src/types/room.ts
export type RoomStatus = 'Available' | 'Occupied' | 'Maintenance';

export type HousekeepingStatus = 'Ready' | 'Dirty' | 'Cleaning';

export type ApiRoomStatus = 'available' | 'occupied' | 'maintenance';
export type ApiHousekeepingStatus = 'ready' | 'dirty' | 'cleaning';

export interface RoomHistoryItem {
  id: string;
  title: string;
  timestamp: string;
  badgeText: string;
  eventType: 'check' | 'checkout' | 'maintenance';
}

export interface Room {
  id: string;
  roomNumber: string;
  roomTypeId: string;
  roomTypeName: string;
  roomTypeCode: string;
  floor: number; // e.g. 2 -> "Level 2"
  capacity: number; // e.g. 2 -> "2 guests"
  roomStatus: RoomStatus;
  housekeepingStatus: HousekeepingStatus;
  description: string;
  guestInHouse: string; // e.g. "None" or guest name
  futureAssignedStays: number;
  maintenanceHold: string; // e.g. "None" or hold reason
  needsCleaningAlert?: boolean;
  history: RoomHistoryItem[];
}

export interface RoomPage {
  data: Room[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface RoomFilters {
  search?: string;
  status?: ApiRoomStatus;
  floor?: number;
  per_page?: number;
  page?: number;
}

export interface RoomPayload {
  roomNumber: string;
  roomTypeId: string;
  roomTypeName: string;
  roomTypeCode: string;
  floor: number;
  capacity: number;
  roomStatus: RoomStatus;
  housekeepingStatus: HousekeepingStatus;
  description: string;
}

export interface RoomApiPayload {
  room_type_id: number;
  room_number: string;
  floor: number;
  status: ApiRoomStatus;
  housekeeping_status: ApiHousekeepingStatus;
  description: string;
}

export interface RoomOptionType {
  id: string;
  name: string;
  code: string;
  defaultCapacity: number;
}
