// src/types/roomType.ts
export type RoomTypeStatus = 'Active' | 'Draft';

export interface RoomType {
  id: string;
  name: string;
  code: string;
  description: string;
  facilities: string[];
  capacity: number;
  roomsCount: number;
  reservationsCount: number;
  baseRate: number;
  status: RoomTypeStatus;
  imageUrl: string;
}

export interface RoomTypePayload {
  name: string;
  code: string;
  description: string;
  facilities: string[];
  capacity: number;
  baseRate: number;
  status: RoomTypeStatus;
  imageUrl: string;
}