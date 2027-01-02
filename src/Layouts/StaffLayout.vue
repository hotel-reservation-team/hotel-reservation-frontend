<template>
  <div class="flex min-h-screen bg-[#F4F8F1]">
    <div v-if="sidebarOpen" class="fixed inset-0 z-40 bg-black/40 lg:hidden" aria-hidden="true" @click="sidebarOpen = false" />
    <StaffSidebar id="staff-sidebar" :is-open="sidebarOpen" @close="sidebarOpen = false" />
    <div class="flex min-w-0 flex-1 flex-col">
      <StaffNavbar :sidebar-open="sidebarOpen" @toggle-sidebar="sidebarOpen = !sidebarOpen" />
      <main class="min-w-0 flex-1 p-4 sm:p-6"><RouterView /></main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import StaffNavbar from '../components/staff/StaffNavbar.vue';
import StaffSidebar from '../components/staff/StaffSidebar.vue';
const sidebarOpen = ref(false);
</script>
