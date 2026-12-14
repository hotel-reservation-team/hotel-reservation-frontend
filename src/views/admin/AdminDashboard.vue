<template>
  <div class="mx-auto w-full max-w-[1500px] space-y-5 pb-6 sm:space-y-7 sm:pb-8">
    <DashboardHeader :name="authStore.user?.name" :email="authStore.user?.email" :role="authStore.user?.role" />

    <div v-if="dashboard.error" class="flex flex-col gap-3 rounded-xl border border-[#E8D7B0] bg-[#FFF9EA] px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-4" role="alert">
      <div class="flex items-start gap-3"><CircleAlert :size="19" class="mt-0.5 shrink-0 text-[#A17A26]" /><div><p class="text-sm font-semibold text-[#755B22]">Dashboard data could not be loaded</p><p class="mt-1 text-xs leading-5 text-[#806F4C]">{{ dashboard.error }}</p></div></div>
      <button type="button" class="inline-flex h-9 shrink-0 items-center justify-center gap-2 self-start rounded-lg border border-[#D9C99F] bg-white px-3 text-xs font-semibold text-[#6C5726] transition hover:bg-[#FFFDF7] disabled:opacity-60 sm:self-center" :disabled="dashboard.loading" @click="loadDashboard"><RefreshCw :size="14" :class="dashboard.loading ? 'animate-spin' : ''" /> Retry</button>
    </div>

    <DashboardSkeleton v-if="dashboard.loading && !dashboard.data" />
    <template v-else>
      <section aria-label="Property statistics" class="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4 xl:grid-cols-4">
        <StatCard v-for="card in cards" :key="card.title" :title="card.title" :value="card.value" :description="card.description" :icon="card.icon" :format="card.format" />
      </section>
      <section class="grid min-w-0 grid-cols-1 gap-4 sm:gap-5 xl:grid-cols-[1.55fr_1fr]">
        <RevenueChart :data="null" :loading="dashboard.loading" />
        <RoomOccupancy :occupancy="null" :loading="dashboard.loading" />
      </section>
      <RecentReservations :bookings="dashboard.data?.recent_bookings ?? null" :loading="dashboard.loading" />
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useAuthStore } from '../../stores/authStore';
import { useAdminDashboardStore } from '../../stores/adminDashboard';
import DashboardHeader from '../../components/admin/DashboardHeader.vue';
import DashboardSkeleton from '../../components/admin/DashboardSkeleton.vue';
import RecentReservations from '../../components/admin/RecentReservations.vue';
import RevenueChart from '../../components/admin/RevenueChart.vue';
import RoomOccupancy from '../../components/admin/RoomOccupancy.vue';
import StatCard from '../../components/admin/StatCard.vue';
import type { DashboardData } from '../../types/dashboard';
import {
  BedDouble, CalendarCheck2, CalendarDays, CircleAlert, CircleDollarSign,
  DoorOpen, LogIn, LogOut, RefreshCw,
} from 'lucide-vue-next';

const authStore = useAuthStore();
const dashboard = useAdminDashboardStore();

const cards = computed(() => {
  const stats: DashboardData | null = dashboard.data;
  return [
    { title: 'Total Rooms', value: stats?.total_rooms, description: 'Rooms across the property', icon: BedDouble },
    { title: 'Available Rooms', value: stats?.available_rooms, description: 'Ready to be reserved', icon: DoorOpen },
    { title: 'Active Bookings', value: stats?.total_bookings, description: 'Bookings recorded', icon: BedDouble },
    { title: 'Occupied Rooms', value: undefined, description: 'Currently in use', icon: LogIn },
    { title: "Today's Check-ins", value: undefined, description: 'Arrivals scheduled today', icon: CalendarDays },
    { title: "Today's Check-outs", value: undefined, description: 'Departures scheduled today', icon: LogOut },
    { title: 'Total Revenue', value: undefined, description: 'Revenue recorded to date', icon: CircleDollarSign, format: 'currency' as const },
    { title: "Today's Room Revenue", value: undefined, description: 'Room revenue for today', icon: CalendarCheck2, format: 'currency' as const },
  ];
});

function loadDashboard() {
  return dashboard.fetchDashboard(true);
}

onMounted(() => {
  void dashboard.fetchDashboard();
});
</script>
