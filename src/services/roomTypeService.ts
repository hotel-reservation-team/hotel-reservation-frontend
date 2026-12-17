import axios from 'axios';
import api from './api';
import type { RoomType, RoomTypePage, RoomTypePayload } from '../types/roomType';

const ROOM_TYPES_ENDPOINT = '/admin/room-types';
const DEFAULT_API_BASE_URL =
  'https://hotel-room-reservation-system-laravel.onrender.com/api';
const ASSET_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL
).replace(/\/+$/, '');

export interface RoomTypeFilters {
  search?: string;
  status?: 'active' | 'inactive';
  capacity?: number | string;
  min_rate?: number;
  max_rate?: number;
  per_page?: number | string;
  page?: number | string;
}

type ApiRecord = Record<string, unknown>;

function asRecord(value: unknown): ApiRecord {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as ApiRecord)
    : {};
}

function toString(value: unknown, fallback = ''): string {
  return typeof value === 'string' || typeof value === 'number'
    ? String(value)
    : fallback;
}

function toNumber(value: unknown, fallback = 0): number {
  const number = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function normalizeStatus(value: unknown): RoomType['status'] {
  return toString(value).toLowerCase() === 'active' ? 'Active' : 'Draft';
}

function normalizeFacilities(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((item) => toString(item).trim()).filter(Boolean);
  }
  if (typeof value !== 'string' || !value.trim()) return [];

  try {
    const parsed: unknown = JSON.parse(value);
    if (Array.isArray(parsed)) return normalizeFacilities(parsed);
  } catch {
    // Laravel may return a comma-separated facilities string.
  }
  return value.split(',').map((item) => item.trim()).filter(Boolean);
}

function normalizeImageUrl(value: unknown): string {
  const imagePath = toString(value).trim();
  if (!imagePath) return '';
  if (
    /^(?:[a-z][a-z\d+.-]*:)?\/\//i.test(imagePath) ||
    /^(data|blob):/i.test(imagePath)
  ) {
    return imagePath;
  }

  const normalizedPath = imagePath.replace(/^\/+/, '');
  const publicPath = normalizedPath.startsWith('storage/')
    ? normalizedPath
    : 'storage/' + normalizedPath;

  try {
    const backendOrigin = new URL(ASSET_BASE_URL, window.location.origin).origin;
    return new URL(publicPath, backendOrigin + '/').toString();
  } catch {
    return imagePath;
  }
}

function normalizeRoomType(value: unknown): RoomType {
  const item = asRecord(value);
  return {
    id: toString(item.id),
    name: toString(item.name, 'Unnamed room type'),
    code: toString(item.code),
    description: toString(item.description),
    facilities: normalizeFacilities(item.facilities),
    capacity: toNumber(item.capacity),
    roomsCount: toNumber(item.rooms_count),
    rooms: Array.isArray(item.rooms) ? item.rooms : undefined,
    reservationsCount: toNumber(item.reservations_count),
    baseRate: toNumber(item.base_nightly_rate),
    status: normalizeStatus(item.status),
    imageUrl: normalizeImageUrl(item.image_url),
  };
}

function unwrapResource(value: unknown): unknown {
  const envelope = asRecord(value);
  return envelope.data ?? value;
}

function getListRecords(value: unknown): unknown[] {
  const envelope = asRecord(value);
  const payload = envelope.data;

  // Laravel pagination: { data: { current_page, data: [...], ... } }
  const page = asRecord(payload);
  if (Array.isArray(page.data)) return page.data;

  // Also accept a non-paginated Laravel resource collection.
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(envelope.data)) return envelope.data;
  return [];
}

function normalizePage(value: unknown): RoomTypePage {
  const envelope = asRecord(value);
  const page = asRecord(envelope.data);
  const records = Array.isArray(page.data) ? page.data : getListRecords(value);
  const normalizedRecords = records.map(normalizeRoomType);

  return {
    data: normalizedRecords,
    current_page: toNumber(page.current_page, 1),
    per_page: toNumber(page.per_page, normalizedRecords.length || 15),
    total: toNumber(page.total, normalizedRecords.length),
    last_page: Math.max(1, toNumber(page.last_page, 1)),
  };
}

async function requestRoomTypePage(
  filters: RoomTypeFilters = {}
): Promise<RoomTypePage> {
  try {
    const response = await api.get<unknown>(ROOM_TYPES_ENDPOINT, {
      params: filters,
    });
    return normalizePage(response.data);
  } catch (error) {
    return throwApiError(error);
  }
}
function toApiFields(payload: Partial<RoomTypePayload>): ApiRecord {
  const fields: ApiRecord = {};
  if (payload.name !== undefined) fields.name = payload.name;
  if (payload.code !== undefined) fields.code = payload.code;
  if (payload.capacity !== undefined) fields.capacity = payload.capacity;
  if (payload.baseRate !== undefined) {
    fields.base_nightly_rate = payload.baseRate;
  }
  if (payload.description !== undefined) fields.description = payload.description;
  if (payload.status !== undefined) {
    fields.status = payload.status === 'Active' ? 'active' : 'inactive';
  }
  return fields;
}

function toFormData(payload: Partial<RoomTypePayload>): FormData {
  const formData = new FormData();
  const fields = toApiFields(payload);

  for (const [key, value] of Object.entries(fields)) {
    if (value !== undefined && value !== null) {
      formData.append(key, String(value));
    }
  }

  if (payload.facilities !== undefined) {
    payload.facilities.forEach((facility) => {
      formData.append('facilities[]', facility);
    });
  }
  if (payload.imageFile instanceof File) {
    formData.append('image', payload.imageFile);
  }
  if (payload.removeImage) {
    formData.append('remove_image', '1');
  }

  return formData;
}

export type RoomTypeValidationErrors = Record<string, string[]>;

export class RoomTypeRequestError extends Error {
  constructor(
    message: string,
    readonly validationErrors: RoomTypeValidationErrors = {},
    readonly status?: number
  ) {
    super(message);
    this.name = 'RoomTypeRequestError';
  }
}
function errorMessage(error: unknown): string {
  if (!axios.isAxiosError<unknown>(error)) {
    return error instanceof Error ? error.message : 'Room type request failed.';
  }

  const status = error.response?.status;
  const body = asRecord(error.response?.data);
  const serverMessage = toString(body.message).trim();
  if (status === 409 && serverMessage) return serverMessage;
  const validationErrors = asRecord(body.errors);
  const details = Object.entries(validationErrors)
    .flatMap(([field, messages]) => {
      const list = Array.isArray(messages) ? messages : [messages];
      return list
        .map((message) => field + ': ' + toString(message))
        .filter((message) => !message.endsWith(': '));
    })
    .join(' ');

  const statusMessages: Record<number, string> = {
    401: 'Your session has expired. Please sign in again.',
    403: 'You do not have permission to manage room types.',
    404: 'The requested room type was not found.',
    409: 'This room type cannot be deleted while rooms are using it.',
    422: 'Please correct the room type information and try again.',
    500: 'The server could not complete the room type request.',
  };
  const fallback =
    status !== undefined
      ? statusMessages[status] || 'Room type request failed (' + status + ').'
      : 'Unable to connect to the room type service. Please try again.';
  return [fallback, serverMessage, details].filter(Boolean).join(' ');
}

function throwApiError(error: unknown): never {
  if (error instanceof RoomTypeRequestError) throw error;
  const body = axios.isAxiosError<unknown>(error)
    ? asRecord(error.response?.data)
    : {};
  const rawErrors = asRecord(body.errors);
  const validationErrors: RoomTypeValidationErrors = {};

  for (const [field, messages] of Object.entries(rawErrors)) {
    const list = Array.isArray(messages) ? messages : [messages];
    validationErrors[field] = list
      .map((message) => toString(message).trim())
      .filter(Boolean);
  }

  const status = axios.isAxiosError<unknown>(error) ? error.response?.status : undefined;
  throw new RoomTypeRequestError(errorMessage(error), validationErrors, status);
}

function multipartConfig(methodOverride = false) {
  return {
    headers: {
      // Clear the shared JSON default; Axios/the browser will add the multipart boundary.
      'Content-Type': null,
      ...(methodOverride ? { 'X-HTTP-Method-Override': 'PUT' } : {}),
    },
  };
}

export const roomTypeService = {
  async getPage(filters: RoomTypeFilters = {}): Promise<RoomTypePage> {
    return requestRoomTypePage(filters);
  },

  async getAll(filters: RoomTypeFilters = {}): Promise<RoomType[]> {
    return (await requestRoomTypePage(filters)).data;
  },

  async getById(id: string): Promise<RoomType> {
    try {
      const response = await api.get<unknown>(
        ROOM_TYPES_ENDPOINT + '/' + encodeURIComponent(id)
      );
      const roomType = asRecord(response.data).data;
      const record = asRecord(roomType);
      if (!roomType || typeof roomType !== 'object' || Array.isArray(roomType) || record.id == null) {
        throw new RoomTypeRequestError('The requested room type was not found.', {}, 404);
      }
      return normalizeRoomType(roomType);
    } catch (error) {
      return throwApiError(error);
    }
  },
  async create(payload: RoomTypePayload): Promise<RoomType> {
    try {
      const response = await api.post<unknown>(
        ROOM_TYPES_ENDPOINT,
        toFormData(payload),
        multipartConfig()
      );
      return normalizeRoomType(unwrapResource(response.data));
    } catch (error) {
      return throwApiError(error);
    }
  },

  async update(
    id: string,
    payload: Partial<RoomTypePayload>
  ): Promise<RoomType> {
    try {
      const response = await api.post<unknown>(
        ROOM_TYPES_ENDPOINT + '/' + encodeURIComponent(id),
        toFormData(payload),
        multipartConfig(true)
      );
      return normalizeRoomType(unwrapResource(response.data));
    } catch (error) {
      return throwApiError(error);
    }
  },

  async remove(id: string): Promise<void> {
    try {
      await api.delete(ROOM_TYPES_ENDPOINT + '/' + encodeURIComponent(id));
    } catch (error) {
      return throwApiError(error);
    }
  },
};





