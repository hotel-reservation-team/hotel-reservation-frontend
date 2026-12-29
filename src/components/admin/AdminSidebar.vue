<template>
  <aside
    :class="isOpen
      ? 'fixed inset-y-0 left-0 z-50 flex w-[min(18rem,85vw)] shadow-2xl lg:sticky lg:inset-auto lg:top-0 lg:z-auto lg:w-[252px] lg:shadow-none'
      : 'hidden lg:sticky lg:top-0 lg:flex lg:w-[252px]'"
    class="h-dvh shrink-0 flex-col overflow-y-auto bg-[#103F31] px-4 pb-5 pt-0 font-sans text-[#E1EAE5] lg:h-screen"
    aria-label="Admin navigation"
  >
    <div class="relative flex h-[72px] w-full items-center justify-between">
      <RouterLink
        to="/admin/dashboard"
        class="flex h-[72px] w-[220px] items-center rounded-lg no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B7D8C6]"
        aria-label="Serey admin home"
        @click="emit('close')"
      >
        <img :src="logoUrl" alt="Serey Hotel Reservation" class="h-[72px] w-[220px] object-contain object-left" />
      </RouterLink>
      <button
        type="button"
        class="absolute right-0 top-4 flex h-10 w-10 items-center justify-center rounded-xl text-[#E1EAE5] hover:bg-[#174C3C] lg:hidden"
        aria-label="Close admin menu"
        @click="emit('close')"
      >
        <X :size="20" />
      </button>
    </div>

    <div class="mb-5 border-t border-[#527568]" aria-hidden="true" />

    <p class="mb-2 ml-2 text-[11px] font-semibold tracking-[0.08em] text-[#AFC5B8]">
      ADMIN WORKSPACE
    </p>

    <nav class="flex flex-col gap-1.5" aria-label="Workspace">
      <RouterLink
        v-for="item in navigationItems"
        :key="item.to"
        :to="item.to"
        class="group flex min-h-[43px] items-center gap-3 rounded-[9px] px-3 text-[14px] font-medium text-[#DCE7E0] no-underline transition-all duration-200 hover:bg-[#174C3C] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B7D8C6]"
        active-class="!bg-[#245B47] !text-white font-semibold"
        exact-active-class="!bg-[#245B47] !text-white font-semibold"
        @click="emit('close')"
      >
        <component :is="item.icon" :size="19" :stroke-width="2" class="shrink-0 text-[#C4D7CB] transition-colors group-hover:text-white" aria-hidden="true" />
        <span>{{ item.label }}</span>
      </RouterLink>
    </nav>

    <footer class="mt-auto pt-4">
      <div class="mb-3 border-t border-[#527568]" aria-hidden="true" />
      <div class="px-2">
        <p class="text-[11px] font-semibold tracking-[0.08em] text-[#E1EAE5]">SEREY RIVERSIDE</p>
        <p class="mt-1 text-[10px] text-[#B9CCC2]">Phnom Penh · Property 01</p>
      </div>
    </footer>
  </aside>
</template>

<script setup lang="ts">
import {
  ShieldCheck,
  Bed,
  CalendarDays,
  ChartNoAxesColumnIncreasing,
  ClipboardList,
  LayoutGrid,
  LogOut,
  Settings,
  UsersRound,
  X,
} from 'lucide-vue-next';

defineProps<{ isOpen: boolean }>();
const emit = defineEmits<{ (event: 'close'): void }>();

const logoUrl = new URL('../../assets/serey-logo-horizontal.svg', import.meta.url).href;

const navigationItems = [
  { label: 'Overview', to: '/admin/dashboard', icon: LayoutGrid },
  { label: 'User Management', to: '/admin/users', icon: UsersRound },
  { label: 'Room Types', to: '/admin/room-types', icon: ClipboardList },
  { label: 'Rooms', to: '/admin/rooms', icon: Bed },
  { label: 'Check-in', to: '/admin/check-in', icon: ShieldCheck },
  { label: 'Check-out', to: '/admin/check-out', icon: LogOut },
  { label: 'Reservations', to: '/admin/reservation', icon: CalendarDays },
  { label: 'Reports', to: '/admin/report', icon: ChartNoAxesColumnIncreasing },
  { label: 'Settings', to: '/admin/setting', icon: Settings },
];
</script>
