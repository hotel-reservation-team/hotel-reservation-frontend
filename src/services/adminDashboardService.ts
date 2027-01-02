import api from './api';
import type { DashboardData } from '../types/dashboard';

type DashboardPayload = DashboardData | { data?: DashboardData };

function normalizeRevenue(value: unknown): number | null | undefined {
  if (value == null) return value;
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (typeof value === 'string' && value.trim() !== '') {
    const amount = Number(value);
    return Number.isFinite(amount) ? amount : null;
  }
  return null;
}

/** Fetches the documented admin dashboard response through the shared Axios client. */
export async function getAdminDashboard(): Promise<DashboardData> {
  const response = await api.get<DashboardPayload>('/admin/dashboard', {
    headers: { Accept: 'application/json' },
  });
  // Axios puts the HTTP body in response.data. Some API responses wrap that
  // body once more as { data: ... }, while others return the dashboard fields
  // directly. Support both shapes without reading response.data.data blindly.
  const body = response.data;
  const payload = 'data' in body && body.data && typeof body.data === 'object'
    ? body.data
    : body;

  return {
    ...payload,
    total_revenue: normalizeRevenue(payload.total_revenue),
    today_is_room_revenue: normalizeRevenue(payload.today_is_room_revenue),
  };
}
