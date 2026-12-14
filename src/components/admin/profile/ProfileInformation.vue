<template>
  <section class="h-full rounded-2xl border border-[#DCE6DC] bg-white p-5 shadow-sm sm:p-6">
    <div class="mb-5"><h2 class="text-base font-semibold text-[#103F31]">Personal information</h2><p class="mt-1 text-sm text-[#6B7280]">Details associated with your administrator account.</p></div>
    <dl class="grid gap-x-8 gap-y-5 sm:grid-cols-2">
      <div v-for="item in items" :key="item.label"><dt class="text-xs font-medium uppercase tracking-wide text-[#6B7280]">{{ item.label }}</dt><dd class="mt-1.5 break-words text-sm font-medium text-[#243B31]">{{ item.value }}</dd></div>
    </dl>
  </section>
</template>
<script setup lang="ts">
import { computed } from 'vue';
import type { AdminProfile } from '../../../types/adminProfile';
const props = defineProps<{ profile: AdminProfile }>();
const items = computed(() => [
  { label: 'Full name', value: props.profile.name },
  { label: 'Email address', value: props.profile.email },
  { label: 'Phone number', value: props.profile.phone || 'Not provided' },
  { label: 'Role', value: props.profile.role.toLowerCase() === 'admin' ? 'Administrator' : props.profile.role },
]);
</script>
