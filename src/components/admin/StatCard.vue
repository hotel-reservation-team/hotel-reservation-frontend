<template>
  <article class="min-w-0 rounded-2xl border border-[#E3EBE5] bg-white p-4 shadow-[0_4px_16px_rgba(24,59,48,0.035)] sm:p-5">
    <div class="flex items-start justify-between gap-3">
      <p class="min-w-0 text-sm font-medium leading-5 text-[#6B7280]">{{ title }}</p>
      <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EFF5F0] text-[#24634B]"><component :is="icon" :size="19" :stroke-width="1.8" /></span>
    </div>
    <p class="mt-4 text-2xl font-semibold tracking-tight text-[#183B30] sm:mt-5 sm:text-[28px]">{{ formattedValue }}</p>
    <p class="mt-1 text-xs leading-5 text-[#88948D]">{{ description }}</p>
  </article>
</template>

<script setup lang="ts">
import { computed, type Component } from 'vue';

const props = defineProps<{
  title: string;
  value: number | null | undefined;
  description: string;
  icon: Component;
  format?: 'number' | 'currency';
}>();

const formattedValue = computed(() => {
  if (props.value == null || !Number.isFinite(props.value)) return '—';
  return props.format === 'currency'
    ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(props.value)
    : new Intl.NumberFormat().format(props.value);
});
</script>
