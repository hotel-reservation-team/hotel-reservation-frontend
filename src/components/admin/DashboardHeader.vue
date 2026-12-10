<template>
  <div class="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
    <div>
      <p class="text-[11px] font-bold tracking-[0.18em] text-[#6C8C78]">PROPERTY PERFORMANCE</p>
      <h1 class="mt-2 text-3xl font-semibold tracking-tight text-[#183B30]">Admin Dashboard</h1>
      <p class="mt-2 text-sm text-[#6B7280]">Welcome back, {{ name }}<span v-if="role"> · {{ role }}</span></p>
     
    </div>
    <div class="flex items-center gap-3">
      <span class="text-sm text-[#6B7280]">{{ dateLabel }}</span>
      <RouterLink to="/admin/report" class="inline-flex h-10 items-center gap-2 rounded-xl bg-[#174A3A] px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#103F31] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#174A3A]">
        <ChartNoAxesColumnIncreasing :size="16" /> View Reports
      </RouterLink>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { ChartNoAxesColumnIncreasing } from 'lucide-vue-next';

const props = defineProps<{ name?: string | null; email?: string | null; role?: string | null }>();
const name = computed(() => props.name?.trim() || 'there');
const dateLabel = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(new Date());
</script>
