<template>
  <div class="flex min-h-screen bg-[#F4F8F1]">
    <div
      v-if="sidebarOpen"
      class="fixed inset-0 z-40 bg-black/40 lg:hidden"
      aria-hidden="true"
      @click="sidebarOpen = false"
    />
    <AdminSidebar id="admin-sidebar" :is-open="sidebarOpen" @close="sidebarOpen = false" />
    <div class="flex min-w-0 flex-1 flex-col">
      <AdminNavbar :sidebar-open="sidebarOpen" @toggle-sidebar="sidebarOpen = !sidebarOpen" />
      <main class="min-w-0 flex-1 p-4 sm:p-6">
        <RouterView />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import AdminNavbar from '../components/admin/AdminNavbar.vue';
import AdminSidebar from '../components/admin/AdminSidebar.vue'

const sidebarOpen = ref(false);
</script>
