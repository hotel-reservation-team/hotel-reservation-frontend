<template>
  <section class="relative isolate min-h-48 overflow-hidden rounded-2xl border border-[#D2E1D5] bg-[#EAF2EA] px-5 py-8 shadow-sm sm:px-8 sm:py-10">
    <div aria-hidden="true" class="pointer-events-none absolute -right-10 -top-20 -z-10 h-64 w-64 rounded-full border-[32px] border-[#D5E6D8]/70"></div>
    <div aria-hidden="true" class="pointer-events-none absolute -bottom-24 right-1/4 -z-10 h-44 w-44 rounded-full bg-[#DCEBDD]/70"></div>
    <div class="flex min-h-28 items-center gap-5 sm:gap-6">
      <img v-if="profile.avatar_url" :src="profile.avatar_url" :alt="`${profile.name} profile photo`" class="h-20 w-20 shrink-0 rounded-full object-cover ring-4 ring-white shadow-sm sm:h-24 sm:w-24" />
      <div v-else class="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-[#174A3A] text-2xl font-semibold text-white ring-4 ring-white shadow-sm sm:h-24 sm:w-24 sm:text-3xl">{{ initials }}</div>
      <div class="min-w-0">
        <p class="mb-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#527568]">Administrator profile</p>
        <h1 class="truncate text-xl font-semibold text-[#103F31] sm:text-2xl">{{ profile.name }}</h1>
        <p class="mt-1 truncate text-sm text-[#52675C]">{{ profile.email }}</p>
        <span class="mt-3 inline-flex rounded-full border border-[#C8DCCB] bg-white/80 px-3 py-1 text-xs font-semibold text-[#174A3A]">{{ roleLabel }}</span>
      </div>
    </div>
  </section>
</template>
<script setup lang="ts">
import { computed } from 'vue';
import type { AdminProfile } from '../../../types/adminProfile';
const props = defineProps<{ profile: AdminProfile }>();
const initials = computed(() => props.profile.name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('') || 'A');
const roleLabel = computed(() => props.profile.role.toLowerCase() === 'admin' ? 'Administrator' : props.profile.role);
</script>
