import { defineStore } from 'pinia';
import { ref } from 'vue';
import { getDashboard } from '../services/dashboard.service';
import type { DashboardData } from '../types/dashboard';
import { dashboardMock } from '../mocks/dashboardMock';

// Set to false when the dashboard endpoint and response mapping are ready.
const USE_DASHBOARD_MOCK = true;

export const useDashboardStore = defineStore('dashboard', () => {
  const data = ref<DashboardData | null>(null);
  const loading = ref(false);
  const error = ref('');

  async function fetchDashboard() {
    if (loading.value) return;
    loading.value = true;
    error.value = '';
    try {
      data.value = USE_DASHBOARD_MOCK ? dashboardMock : await getDashboard();
    } catch (cause: unknown) {
      error.value = cause instanceof Error
        ? cause.message
        : 'Dashboard data could not be loaded. Please try again.';
      data.value = null;
    } finally {
      loading.value = false;
    }
  }

  function clearError() {
    error.value = '';
  }

  return { data, loading, error, fetchDashboard, clearError };
});
