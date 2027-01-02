<template>
  <aside
    :class="isOpen
      ? 'fixed inset-y-0 left-0 z-50 flex w-[min(18rem,85vw)] shadow-2xl lg:sticky lg:inset-auto lg:top-0 lg:z-auto lg:w-[252px] lg:shadow-none'
      : 'hidden lg:sticky lg:top-0 lg:flex lg:w-[252px]'"
    class="h-dvh shrink-0 flex-col overflow-y-auto bg-[#103F31] px-4 pb-5 pt-0 text-[#E1EAE5] lg:h-screen"
    aria-label="Front desk navigation"
  >
    <div class="relative flex h-[72px] items-center justify-between">
      <RouterLink
        to="/staff/staffdashboard"
        class="flex h-[72px] w-[220px] items-center"
        aria-label="Serey front desk home"
        @click="emit('close')"
      >
        <img
          :src="logoUrl"
          alt="Serey Hotel Reservation"
          class="h-[72px] w-[220px] object-contain object-left"
        />
      </RouterLink>
      <button
        type="button"
        class="absolute right-0 top-4 flex h-10 w-10 items-center justify-center rounded-xl hover:bg-[#174C3C] lg:hidden"
        aria-label="Close menu"
        @click="emit('close')"
      >
        <X :size="20" />
      </button>
    </div>
    <div class="mb-5 border-t border-[#527568]" />
    <p class="mb-2 ml-2 text-[11px] font-semibold tracking-[0.08em] text-[#AFC5B8]">FRONT DESK</p>
    <nav class="flex flex-col gap-1.5" aria-label="Front desk">
      <RouterLink
        v-for="item in items"
        :key="item.to"
        :to="item.to"
        class="group flex min-h-[43px] items-center gap-3 rounded-[9px] px-3 text-sm font-medium text-[#DCE7E0] transition hover:bg-[#174C3C] hover:text-white"
        active-class="!bg-[#245B47] !text-white font-semibold"
        exact-active-class="!bg-[#245B47] !text-white font-semibold"
        @click="emit('close')"
      >
        <component :is="item.icon" :size="19" class="shrink-0 text-[#C4D7CB]" />
        <span>{{ item.label }}</span>
      </RouterLink>
    </nav>
    <footer class="mt-auto border-t border-[#527568] px-2 pt-4">
      <p class="text-[11px] font-semibold tracking-[0.08em]">SEREY RIVERSIDE</p>
      <p class="mt-1 text-[10px] text-[#B9CCC2]">Phnom Penh · Property 01</p>
    </footer>
  </aside>
</template>
<script setup lang="ts">
import { CalendarDays, DoorOpen, LayoutGrid, LogIn, LogOut, CreditCard, X } from 'lucide-vue-next';
defineProps<{ isOpen: boolean }>();
const emit = defineEmits<{ close: [] }>();
const logoUrl = new URL('../../assets/serey-logo-horizontal.svg', import.meta.url).href;
const items = [
  { label: 'Overview', to: '/staff/staffdashboard', icon: LayoutGrid },
  { label: 'Availability', to: '/staff/availability', icon: DoorOpen },
  { label: 'Reservations', to: '/staff/reservations', icon: CalendarDays },
  { label: 'Check-in', to: '/staff/check-in', icon: LogIn },
  { label: 'Check-out', to: '/staff/check-out', icon: LogOut },
  { label: 'Payments', to: '/staff/payments', icon: CreditCard },
];
</script>
