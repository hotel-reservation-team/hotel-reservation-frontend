import api from './api';
import type { DashboardData } from '../types/dashboard';

interface DashboardApiResponse {
  data: DashboardData;
}

/** Fetches the documented admin dashboard response through the shared Axios client. */
export async function getAdminDashboard(): Promise<DashboardData> {
  const response = await api.get<DashboardApiResponse>('/admin/dashboard', {
    headers: { Accept: 'application/json' },
  });
  return response.data.data;
}
