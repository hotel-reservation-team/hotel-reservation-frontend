
<template>
  <aside
    class="sticky top-0 flex h-screen shrink-0 flex-col overflow-y-auto
    bg-[#103F31] px-4 pb-5 pt-0 font-sans text-[#E1EAE5]
    max-[640px]:w-[76px] max-[640px]:items-center
    max-[640px]:px-2 max-[640px]:py-4"
    aria-label="Admin navigation"
  >
    <!-- Brand -->
    <RouterLink
      to="/admin/dashboard"
      class="flex h-[72px] w-full
      items-center rounded-lg no-underline 
      focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B7D8C6] max-[640px]:mb-5 max-[640px]:justify-center"
      aria-label="Serey admin home"
    >
      <img
        :src="logoUrl"
        alt="Serey Hotel Reservation"
        class="h-[72px] w-[220px] object-contain object-left 
        max-[640px]:h-11 max-[640px]:w-11"
      />
    </RouterLink>
    <!-- Divider after Logo -->
<div class="mb-5 border-t border-[#527568]"></div>
    <!-- Section heading -->
    <p
      class="mb-2 ml-2 text-[11px] font-semibold
      tracking-[0.08em] text-[#AFC5B8]
      max-[640px]:hidden"
    >
      ADMIN WORKSPACE
    </p>

    <!-- Navigation -->
    <nav
      class="flex flex-col gap-1.5 max-[640px]:w-full"
      aria-label="Workspace"
    >
      <RouterLink
        v-for="item in navigationItems"
        :key="item.to"
        :to="item.to"
        class="group flex min-h-[43px] items-center gap-3
        rounded-[9px] px-3 text-[14px] font-medium
        text-[#DCE7E0] no-underline transition-all
        duration-200 hover:bg-[#174C3C] hover:text-white
        focus-visible:outline-2 focus-visible:outline-offset-2
        focus-visible:outline-[#B7D8C6]
        max-[640px]:justify-center max-[640px]:px-0"
        active-class="!bg-[#245B47] !text-white font-semibold"
        exact-active-class="!bg-[#245B47] !text-white font-semibold"
      >
        <component
          :is="item.icon"
          :size="19"
          :stroke-width="2"
          class="shrink-0 text-[#C4D7CB]
          transition-colors group-hover:text-white"
          aria-hidden="true"
        />

        <span class="max-[640px]:hidden">
          {{ item.label }}
        </span>
      </RouterLink>
    </nav>

    <!-- Footer -->
    <footer class="mt-auto pt-4 max-[640px]:w-full">
      <div
        class="mb-3 border-t border-[#527568]"
        aria-hidden="true"
      ></div>

      <div class="px-2 max-[640px]:hidden">
        <p
          class="text-[11px] font-semibold tracking-[0.08em]
          text-[#E1EAE5]"
        >
          SEREY RIVERSIDE
        </p>

        <p class="mt-1 text-[10px] text-[#B9CCC2]">
          Phnom Penh · Property 01
        </p>

       
      </div>
    </footer>
  </aside>
</template>

<script setup lang="ts">
import {
  Banknote,
  Bed,
  CalendarDays,
  ChartNoAxesColumnIncreasing,
  ClipboardList,
  LayoutGrid,
  UserRound,
  Settings,
  UsersRound,
} from 'lucide-vue-next'

const logoUrl = new URL(
  '../../assets/serey-logo-horizontal.svg',
  import.meta.url
).href

const navigationItems = [
  { label: 'Overview', to: '/admin/dashboard', icon: LayoutGrid },
  { label: 'Users', to: '/admin/user', icon: UsersRound },
  { label: 'Room Types', to: '/admin/roomtype', icon: ClipboardList },
  { label: 'Rooms', to: '/admin/room', icon: Bed },
  { label: 'Nightly Rates', to: '/admin/nightrate', icon: Banknote },
  { label: 'Reservations', to: '/admin/reservation', icon: CalendarDays },
  { label: 'Reports', to: '/admin/report', icon: ChartNoAxesColumnIncreasing },
  { label: 'Settings', to: '/admin/setting', icon: Settings },
  
]
</script>
