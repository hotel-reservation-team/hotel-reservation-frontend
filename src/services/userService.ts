import axios from 'axios';
import api from './api';
import { MOCK_USERS } from '../mocks/mockUsers';
import type {
  CreateUserInput,
  ManagedUser,
  ManagedUserStatus,
  UpdateUserPayload,
  UserListFilters,
  UserPage,
  UserValidationErrors,
} from '../types/user';

// Staff Management is now backed by the confirmed Laravel staff endpoints.
export const USE_USER_MOCK = false;

let mockUserStore: ManagedUser[] = MOCK_USERS.map((user) => ({ ...user }));
let nextMockId = mockUserStore.length + 1;

const mockWait = (ms = 250): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

const cloneUser = (user: ManagedUser): ManagedUser => ({ ...user });

const USERS_ENDPOINT =
  import.meta.env.VITE_USERS_ENDPOINT?.trim() || '/admin/staff';
const USERS_UPDATE_METHOD = (
  import.meta.env.VITE_USERS_UPDATE_METHOD?.trim().toUpperCase() || 'PATCH'
) as '' | 'PUT' | 'PATCH';
const USERS_ACTIVATE_ENDPOINT =
  import.meta.env.VITE_USERS_ACTIVATE_ENDPOINT?.trim() || '/admin/staff/:id/status';
const USERS_DEACTIVATE_ENDPOINT =
  import.meta.env.VITE_USERS_DEACTIVATE_ENDPOINT?.trim() || '/admin/staff/:id/status';
const USERS_STATUS_METHOD = (
  import.meta.env.VITE_USERS_STATUS_METHOD?.trim().toUpperCase() || 'PATCH'
) as '' | 'PATCH' | 'POST' | 'PUT';
const USERS_CREATE_ROLE = import.meta.env.VITE_USERS_CREATE_ROLE?.trim() || '';
const USERS_SEND_PASSWORD_CONFIRMATION =
  import.meta.env.VITE_USERS_SEND_PASSWORD_CONFIRMATION?.trim().toLowerCase() !==
  'false';

type ApiRecord = Record<string, unknown>;

export class UserRequestError extends Error {
  constructor(
    message: string,
    readonly validationErrors: UserValidationErrors = {},
    readonly status?: number,
    readonly isNotConfigured = false
  ) {
    super(message);
    this.name = 'UserRequestError';
  }
}

export interface UserApiConfigStatus {
  listConfigured: boolean;
  updateMethodConfigured: boolean;
  activateConfigured: boolean;
  deactivateConfigured: boolean;
  statusMethodConfigured: boolean;
}

export function getUserApiConfigStatus(): UserApiConfigStatus {
  return {
    listConfigured: Boolean(USERS_ENDPOINT),
    updateMethodConfigured:
      USERS_UPDATE_METHOD === 'PUT' || USERS_UPDATE_METHOD === 'PATCH',
    activateConfigured: Boolean(USERS_ACTIVATE_ENDPOINT),
    deactivateConfigured: Boolean(USERS_DEACTIVATE_ENDPOINT),
    statusMethodConfigured:
      USERS_STATUS_METHOD === 'PATCH' ||
      USERS_STATUS_METHOD === 'POST' ||
      USERS_STATUS_METHOD === 'PUT',
  };
}

export function isUserApiConfigured(): boolean {
  return USE_USER_MOCK || Boolean(USERS_ENDPOINT);
}

function asRecord(value: unknown): ApiRecord {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as ApiRecord)
    : {};
}

function toText(value: unknown, fallback = ''): string {
  return typeof value === 'string' || typeof value === 'number'
    ? String(value)
    : fallback;
}

function toNumber(value: unknown, fallback = 0): number {
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function normalizeUserStatus(item: ApiRecord): ManagedUserStatus {
  if (typeof item.is_active === 'boolean') {
    return item.is_active ? 'active' : 'inactive';
  }
  if (item.is_active === 1 || item.is_active === '1') return 'active';
  if (item.is_active === 0 || item.is_active === '0') return 'inactive';

  if (typeof item.is_active === 'string') {
    const activeValue = item.is_active.trim().toLowerCase();
    if (activeValue === 'true') return 'active';
    if (activeValue === 'false') return 'inactive';
    if (activeValue === '1') return 'active';
    if (activeValue === '0') return 'inactive';
  }

  const rawStatus = toText(item.status).trim().toLowerCase();
  if (rawStatus === 'active' || rawStatus === 'enabled') return 'active';
  if (rawStatus === 'inactive' || rawStatus === 'disabled' || rawStatus === 'deactivated') {
    return 'inactive';
  }

  throw new UserRequestError(
    'The user response did not contain a valid account status.'
  );
}

function normalizeUser(value: unknown): ManagedUser {
  const item = asRecord(value);
  if (item.id === undefined || item.id === null) {
    throw new UserRequestError(
      'The user response did not contain a valid user record.'
    );
  }

  const status = normalizeUserStatus(item);
  // Explicitly pick only safe non-sensitive fields; never expose passwords or hashes.
  return {
    id: toText(item.id),
    name: toText(item.name, 'Unnamed user'),
    email: toText(item.email),
    role: toText(item.role, '—'),
    isActive: status === 'active',
    status,
    createdAt: toText(item.created_at),
    updatedAt: toText(item.updated_at),
  };
}

function unwrapSingleUser(value: unknown): ManagedUser | null {
  const envelope = asRecord(value);
  const candidate = envelope.data !== undefined ? envelope.data : value;
  const record = asRecord(candidate);
  if (record.id === undefined || record.id === null) return null;
  return normalizeUser(record);
}

function normalizeUserPage(value: unknown): UserPage {
  const envelope = asRecord(value);
  const payload = envelope.data;
  const page = asRecord(payload);
  const meta = asRecord(envelope.meta);

  let rawRecords: unknown[] | null = null;
  if (Array.isArray(page.data)) {
    rawRecords = page.data;
  } else if (Array.isArray(payload)) {
    rawRecords = payload;
  } else if (Array.isArray(value)) {
    rawRecords = value;
  } else if (Array.isArray(envelope.users)) {
    rawRecords = envelope.users;
  }

  if (!rawRecords) {
    throw new UserRequestError(
      'The user list response did not contain a user collection.'
    );
  }

  const users = rawRecords.map(normalizeUser);
  const paginationSource = Array.isArray(page.data) ? page : meta;
  const perPage = Math.max(
    1,
    toNumber(paginationSource.per_page, users.length || 10)
  );
  const total = toNumber(paginationSource.total, users.length);
  const lastPage = Math.max(
    1,
    toNumber(paginationSource.last_page, Math.ceil(total / perPage) || 1)
  );

  return {
    data: users,
    current_page: Math.max(1, toNumber(paginationSource.current_page, 1)),
    per_page: perPage,
    total,
    last_page: lastPage,
  };
}

function requireUsersEndpoint(): string {
  if (!USERS_ENDPOINT) {
    throw new UserRequestError(
      'User Management API endpoint is not configured. Confirm the Laravel backend route and set VITE_USERS_ENDPOINT.',
      {},
      undefined,
      true
    );
  }
  return USERS_ENDPOINT.replace(/\/+$/, '');
}

function requireUpdateMethod(): 'PUT' | 'PATCH' {
  if (USERS_UPDATE_METHOD !== 'PUT' && USERS_UPDATE_METHOD !== 'PATCH') {
    throw new UserRequestError(
      'Update User HTTP method is not configured. Confirm PUT or PATCH with the backend and set VITE_USERS_UPDATE_METHOD.',
      {},
      undefined,
      true
    );
  }
  return USERS_UPDATE_METHOD;
}

function resolveStatusEndpoint(
  action: 'activate' | 'deactivate',
  id: string | number
): { url: string; method: 'PATCH' | 'POST' | 'PUT' } {
  const template =
    action === 'activate' ? USERS_ACTIVATE_ENDPOINT : USERS_DEACTIVATE_ENDPOINT;
  const envName =
    action === 'activate'
      ? 'VITE_USERS_ACTIVATE_ENDPOINT'
      : 'VITE_USERS_DEACTIVATE_ENDPOINT';

  if (!template) {
    throw new UserRequestError(
      `Account ${action} endpoint is not configured. Confirm the Laravel backend route and set ${envName}.`,
      {},
      undefined,
      true
    );
  }

  if (
    USERS_STATUS_METHOD !== 'PATCH' &&
    USERS_STATUS_METHOD !== 'POST' &&
    USERS_STATUS_METHOD !== 'PUT'
  ) {
    throw new UserRequestError(
      'Account status HTTP method is not configured. Confirm PATCH, POST, or PUT with the backend and set VITE_USERS_STATUS_METHOD.',
      {},
      undefined,
      true
    );
  }

  const encodedId = encodeURIComponent(String(id));
  const url = template.includes(':id')
    ? template.replace(':id', encodedId)
    : `${template.replace(/\/+$/, '')}/${encodedId}`;

  return { url, method: USERS_STATUS_METHOD };
}

function extractValidationErrors(body: ApiRecord): UserValidationErrors {
  const rawErrors = asRecord(body.errors);
  const validationErrors: UserValidationErrors = {};

  for (const [field, messages] of Object.entries(rawErrors)) {
    const list = Array.isArray(messages) ? messages : [messages];
    const normalized = list
      .map((item) => toText(item).trim())
      .filter(Boolean);
    if (normalized.length > 0) {
      validationErrors[field] = normalized;
    }
  }

  return validationErrors;
}

function toUserRequestError(error: unknown): UserRequestError {
  if (error instanceof UserRequestError) return error;

  if (!axios.isAxiosError<unknown>(error)) {
    return new UserRequestError(
      error instanceof Error ? error.message : 'User request failed.'
    );
  }

  const status = error.response?.status;
  const body = asRecord(error.response?.data);
  const serverMessage = toText(body.message).trim();
  const validationErrors = extractValidationErrors(body);

  const statusMessages: Record<number, string> = {
    401: 'Your session has expired. Please sign in again.',
    403: 'You do not have permission to manage user accounts.',
    404: 'The requested user account or endpoint was not found.',
    409: 'This action conflicts with the current account state.',
    422: 'Please check the submitted user information and try again.',
    429: 'Too many requests. Please wait a moment and try again.',
    500: 'The server could not complete the user request. Please try again later.',
  };

  let message: string;
  if (error.code === 'ECONNABORTED') {
    message = 'The request timed out. Please try again.';
  } else if (status === undefined) {
    message = 'Unable to connect to the user management service. Please try again.';
  } else {
    message =
      serverMessage ||
      statusMessages[status] ||
      `User request failed (${status}).`;
  }

  return new UserRequestError(message, validationErrors, status);
}

export async function getUserList(
  filters: UserListFilters = {}
): Promise<UserPage> {
  if (USE_USER_MOCK) {
    await mockWait();
    const search = filters.search?.trim().toLowerCase() ?? '';
    const filtered = mockUserStore.filter((user) => {
      const matchesSearch =
        !search ||
        user.name.toLowerCase().includes(search) ||
        user.email.toLowerCase().includes(search);
      const matchesStatus = !filters.status || user.status === filters.status;
      return matchesSearch && matchesStatus;
    });

    const perPage = Math.max(1, filters.per_page ?? 10);
    const total = filtered.length;
    const lastPage = Math.max(1, Math.ceil(total / perPage));
    const currentPage = Math.min(Math.max(1, filters.page ?? 1), lastPage);
    const start = (currentPage - 1) * perPage;

    return {
      data: filtered.slice(start, start + perPage).map(cloneUser),
      current_page: currentPage,
      per_page: perPage,
      total,
      last_page: lastPage,
    };
  }

  const endpoint = requireUsersEndpoint();
  const params: Record<string, string | number> = {};

  if (filters.page !== undefined) params.page = filters.page;
  if (filters.per_page !== undefined) params.per_page = filters.per_page;
  if (filters.search?.trim()) params.search = filters.search.trim();
  if (filters.status) params.status = filters.status;

  try {
    const response = await api.get<unknown>(endpoint, { params });
    return normalizeUserPage(response.data);
  } catch (error) {
    throw toUserRequestError(error);
  }
}

export async function getUserById(id: string | number): Promise<ManagedUser> {
  const userId = String(id).trim();
  if (!userId) {
    throw new UserRequestError('A valid user ID is required.');
  }

  if (USE_USER_MOCK) {
    await mockWait(200);
    const found = mockUserStore.find((user) => user.id === userId);
    if (!found) {
      throw new UserRequestError(
        'The requested user account was not found.',
        {},
        404
      );
    }
    return cloneUser(found);
  }

  const endpoint = requireUsersEndpoint();

  try {
    const response = await api.get<unknown>(
      `${endpoint}/${encodeURIComponent(userId)}`
    );
    const user = unwrapSingleUser(response.data);
    if (!user) {
      throw new UserRequestError('The requested user account was not found.', {}, 404);
    }
    return user;
  } catch (error) {
    throw toUserRequestError(error);
  }
}

export async function createUser(data: CreateUserInput): Promise<ManagedUser> {
  if (USE_USER_MOCK) {
    await mockWait(300);
    const normalizedEmail = data.email.trim().toLowerCase();
    const duplicate = mockUserStore.some(
      (user) => user.email.toLowerCase() === normalizedEmail
    );
    if (duplicate) {
      throw new UserRequestError(
        'The email has already been taken.',
        { email: ['The email has already been taken.'] },
        422
      );
    }

    const now = new Date().toISOString();
    const newUser: ManagedUser = {
      id: String(nextMockId++),
      name: data.name.trim(),
      email: data.email.trim(),
      role: 'receptionist',
      isActive: true,
      status: 'active',
      createdAt: now,
      updatedAt: now,
    };
    mockUserStore = [newUser, ...mockUserStore];
    return cloneUser(newUser);
  }

  const endpoint = requireUsersEndpoint();
  const payload: ApiRecord = {
    name: data.name.trim(),
    email: data.email.trim(),
    password: data.password,
  };

  if (USERS_SEND_PASSWORD_CONFIRMATION && data.passwordConfirmation !== undefined) {
    payload.password_confirmation = data.passwordConfirmation;
  }
  if (USERS_CREATE_ROLE) {
    payload.role = USERS_CREATE_ROLE;
  }

  try {
    const response = await api.post<unknown>(endpoint, payload);
    const user = unwrapSingleUser(response.data);
    if (!user) {
      throw new UserRequestError(
        'The server did not return the created user record.'
      );
    }
    return user;
  } catch (error) {
    throw toUserRequestError(error);
  }
}

export async function updateUser(
  id: string | number,
  data: UpdateUserPayload
): Promise<ManagedUser> {
  const userId = String(id).trim();
  if (!userId) {
    throw new UserRequestError('A valid user ID is required.');
  }

  if (USE_USER_MOCK) {
    await mockWait(300);
    const index = mockUserStore.findIndex((user) => user.id === userId);
    if (index === -1) {
      throw new UserRequestError(
        'The requested user account was not found.',
        {},
        404
      );
    }

    const normalizedEmail = data.email.trim().toLowerCase();
    const duplicate = mockUserStore.some(
      (user) =>
        user.id !== userId && user.email.toLowerCase() === normalizedEmail
    );
    if (duplicate) {
      throw new UserRequestError(
        'The email has already been taken.',
        { email: ['The email has already been taken.'] },
        422
      );
    }

    const updated: ManagedUser = {
      ...mockUserStore[index],
      name: data.name.trim(),
      email: data.email.trim(),
      updatedAt: new Date().toISOString(),
    };
    mockUserStore[index] = updated;
    return cloneUser(updated);
  }

  const endpoint = requireUsersEndpoint();
  const method = requireUpdateMethod();

  const payload: UpdateUserPayload = {
    name: data.name.trim(),
    email: data.email.trim(),
  };
  const url = `${endpoint}/${encodeURIComponent(userId)}`;

  try {
    const response =
      method === 'PATCH'
        ? await api.patch<unknown>(url, payload)
        : await api.put<unknown>(url, payload);
    const user = unwrapSingleUser(response.data);
    if (!user) {
      throw new UserRequestError(
        'The server did not return the updated user record.'
      );
    }
    return user;
  } catch (error) {
    throw toUserRequestError(error);
  }
}

export async function activateUser(
  id: string | number
): Promise<ManagedUser | null> {
  if (USE_USER_MOCK) {
    await mockWait(250);
    const userId = String(id).trim();
    const index = mockUserStore.findIndex((user) => user.id === userId);
    if (index === -1) {
      throw new UserRequestError(
        'The requested user account was not found.',
        {},
        404
      );
    }
    const updated: ManagedUser = {
      ...mockUserStore[index],
      isActive: true,
      status: 'active',
      updatedAt: new Date().toISOString(),
    };
    mockUserStore[index] = updated;
    return cloneUser(updated);
  }

  const { url, method } = resolveStatusEndpoint('activate', id);

  try {
    const response = await api.request<unknown>({
      url,
      method,
      data: { is_active: true },
    });
    return unwrapSingleUser(response.data);
  } catch (error) {
    throw toUserRequestError(error);
  }
}

export async function deactivateUser(
  id: string | number
): Promise<ManagedUser | null> {
  if (USE_USER_MOCK) {
    await mockWait(250);
    const userId = String(id).trim();
    const index = mockUserStore.findIndex((user) => user.id === userId);
    if (index === -1) {
      throw new UserRequestError(
        'The requested user account was not found.',
        {},
        404
      );
    }
    const updated: ManagedUser = {
      ...mockUserStore[index],
      isActive: false,
      status: 'inactive',
      updatedAt: new Date().toISOString(),
    };
    mockUserStore[index] = updated;
    return cloneUser(updated);
  }

  const { url, method } = resolveStatusEndpoint('deactivate', id);

  try {
    const response = await api.request<unknown>({
      url,
      method,
      data: { is_active: false },
    });
    return unwrapSingleUser(response.data);
  } catch (error) {
    throw toUserRequestError(error);
  }
}

export const userService = {
  getUserList,
  getUserById,
  createUser,
  updateUser,
  activateUser,
  deactivateUser,
  isUserApiConfigured,
  getUserApiConfigStatus,
};
