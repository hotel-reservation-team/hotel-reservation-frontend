<template>
  <div class="flex min-h-screen bg-[#F4F8F1]">
    <AdminSidebar />
    <div class="flex min-w-0 flex-1 flex-col">
      <AdminNavbar />
      <main class="min-w-0 flex-1 p-4 sm:p-6">
        <RouterView />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import AdminNavbar from '../components/admin/AdminNavbar.vue';
import AdminSidebar from '../components/admin/AdminSidebar.vue'
</script>
