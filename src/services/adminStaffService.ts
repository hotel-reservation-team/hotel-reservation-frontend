import { ApiRequestError, asRecord, asText, toApiRequestError } from './apiError';
import api from './api';
import type { AdminStaffAccount, AdminStaffListResult } from '../types/adminStaff';

function normalizeStaff(value: unknown): AdminStaffAccount {
  const staff = asRecord(value);
  const id = Number(staff.id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new ApiRequestError('The staff response did not contain a valid staff ID.');
  }

  const rawActive = staff.is_active;
  let isActive: boolean | null = null;
  if (typeof rawActive === 'boolean') {
    isActive = rawActive;
  } else if (rawActive === 1 || rawActive === '1' || rawActive === 'true') {
    isActive = true;
  } else if (rawActive === 0 || rawActive === '0' || rawActive === 'false') {
    isActive = false;
  }

  return {
    id,
    name: asText(staff.name, 'Unnamed staff member'),
    email: asText(staff.email),
    role: asText(staff.role, 'receptionist'),
    isActive,
  };
}

function normalizeStaffList(value: unknown): AdminStaffListResult {
  const envelope = asRecord(value);
  const payload = envelope.data;
  const paginated = asRecord(payload);
  const records = Array.isArray(payload)
    ? payload
    : Array.isArray(paginated.data)
      ? paginated.data
      : Array.isArray(value)
        ? value
        : null;

  if (!records) {
    throw new ApiRequestError('The staff response did not contain a staff list.');
  }

  const meta = Array.isArray(payload) ? asRecord(envelope.meta) : asRecord(paginated.meta);
  const totalValue = meta.total ?? paginated.total ?? envelope.total;
  const total = Number(totalValue);

  return {
    data: records.map(normalizeStaff),
    total: Number.isFinite(total) ? total : undefined,
  };
}

export const adminStaffService = {
  async list(): Promise<AdminStaffListResult> {
    try {
      const response = await api.get<unknown>('/admin/staff');
      return normalizeStaffList(response.data);
    } catch (error) {
      throw toApiRequestError(error, 'staff');
    }
  },
};
