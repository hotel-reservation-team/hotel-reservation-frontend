export type RoomTypeStatus = 'Active' | 'Draft';

export interface RoomType {
  id: string;
  name: string;
  code: string;
  description: string;
  facilities: string[];
  capacity: number;
  roomsCount: number;
  rooms?: unknown[];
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
  imageFile?: File;
  /** Set true only when the existing image should be removed. */
  removeImage?: boolean;
}

export interface RoomTypePage {
  data: RoomType[];
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
}


