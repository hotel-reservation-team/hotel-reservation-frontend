import api from './api';
import type { DashboardData } from '../types/dashboard';

/**
 * Set VITE_DASHBOARD_ENDPOINT to the backend's confirmed dashboard route.
 * The backend route and response schema were not found in this repository.
 */
const dashboardEndpoint = import.meta.env.VITE_DASHBOARD_ENDPOINT?.trim();

export async function getDashboard(): Promise<DashboardData> {
  if (!dashboardEndpoint) {
    throw new Error(
      'Dashboard data is not connected yet. Set VITE_DASHBOARD_ENDPOINT after confirming the backend route.',
    );
  }

  const response = await api.get<unknown>(dashboardEndpoint);
  return mapDashboardResponse(response.data);
}

function mapDashboardResponse(_payload: unknown): DashboardData {
  // TODO: map the confirmed Laravel response fields to DashboardData.
  // Keep the payload unknown until the backend contract is provided; guessing
  // property names here could silently show incorrect business figures.
  throw new Error(
    'The dashboard endpoint responded, but its response mapping is not configured. Confirm the backend response schema.',
  );
}
