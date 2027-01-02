<template>
  <main class="flex min-h-screen items-center justify-center bg-[#F4F8F1] px-4 py-10">
    <section class="w-full max-w-md rounded-2xl border border-[#DCE6DC] bg-white p-6 text-center shadow-sm sm:p-8">
      <ShieldAlert :size="36" class="mx-auto text-[#A76C14]" />
      <h1 class="mt-4 text-2xl font-semibold text-[#183B30]">Access unavailable</h1>
      <p class="mt-2 text-sm leading-6 text-[#6B7280]">
        Your account does not have a supported role for this page.
      </p>
      <RouterLink to="/login" class="mt-6 inline-flex rounded-lg bg-[#174A3A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#103F31]">
        Return to login
      </RouterLink>
    </section>
  </main>
</template>

<script setup lang="ts">
import { ShieldAlert } from 'lucide-vue-next';
</script>
