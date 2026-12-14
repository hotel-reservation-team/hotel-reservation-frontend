import { defineStore } from 'pinia';
import { ref } from 'vue';
import axios from 'axios';
import router from '../router';
import { getAdminDashboard } from '../services/adminDashboardService';
import { useAuthStore } from './authStore';
import type { DashboardData } from '../types/dashboard';

export const useAdminDashboardStore = defineStore('adminDashboard', () => {
  const data = ref<DashboardData | null>(null);
  const loading = ref(false);
  const error = ref('');
  let pendingRequest: Promise<void> | null = null;

  async function fetchDashboard(force = false): Promise<void> {
    if (pendingRequest) return pendingRequest;
    if (data.value && !force) return;

    const authStore = useAuthStore();
    loading.value = true;
    error.value = '';
    const request = (async () => {
      try {
        data.value = await getAdminDashboard();
      } catch (cause: unknown) {
        data.value = null;
        const status = axios.isAxiosError(cause) ? cause.response?.status : undefined;
        if (status === 401) {
          authStore.clearSession();
          await router.replace({ path: '/login', query: { redirect: '/admin/dashboard' } });
          error.value = 'Your session has expired. Please log in again.';
        } else if (status === 403) {
          error.value = 'Access denied. You do not have permission to view this dashboard.';
        } else if (status === 500) {
          error.value = 'A server error occurred while loading the dashboard. Please try again.';
        } else {
          error.value = 'Dashboard data could not be loaded. Please check your connection and try again.';
        }
      } finally {
        loading.value = false;
        pendingRequest = null;
      }
    })();
    pendingRequest = request;
    return request;
  }

  return { data, loading, error, fetchDashboard };
});
