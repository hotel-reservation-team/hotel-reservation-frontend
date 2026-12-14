<template>
  <section class="h-full rounded-2xl border border-[#DCE6DC] bg-white p-5 shadow-sm sm:p-6">
    <div class="mb-5">
      <h2 class="text-base font-semibold text-[#103F31]">Account settings</h2>
      <p class="mt-1 text-sm text-[#6B7280]">Manage your personal details and password.</p>
    </div>
    <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
      <button type="button" class="flex min-h-[76px] items-center gap-4 rounded-xl border border-[#DCE6DC] px-4 py-3 text-left transition hover:border-[#A9C7B3] hover:bg-[#F7F9F6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#174A3A]" @click="$emit('edit')">
        <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EAF3EC] text-[#174A3A]"><UserRoundPen :size="19" aria-hidden="true" /></span>
        <span><span class="block text-sm font-semibold text-[#243B31]">Edit profile</span><span class="mt-1 block text-xs text-[#6B7280]">Update your name and email address.</span></span>
        <ChevronRight :size="18" class="ml-auto shrink-0 text-[#527568]" aria-hidden="true" />
      </button>
      <button type="button" class="flex min-h-[76px] items-center gap-4 rounded-xl border border-[#DCE6DC] px-4 py-3 text-left transition hover:border-[#A9C7B3] hover:bg-[#F7F9F6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#174A3A]" @click="$emit('change-password')">
        <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EAF3EC] text-[#174A3A]"><KeyRound :size="19" aria-hidden="true" /></span>
        <span><span class="block text-sm font-semibold text-[#243B31]">Change password</span><span class="mt-1 block text-xs text-[#6B7280]">Choose a new password for your account.</span></span>
        <ChevronRight :size="18" class="ml-auto shrink-0 text-[#527568]" aria-hidden="true" />
      </button>
    </div>
  </section>
</template>
<script setup lang="ts">
import { ChevronRight, KeyRound, UserRoundPen } from 'lucide-vue-next';
defineEmits<{ edit: []; 'change-password': [] }>();
</script>
