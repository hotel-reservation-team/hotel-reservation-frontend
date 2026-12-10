<template>
  <section class="min-w-0 rounded-2xl border border-[#E3EBE5] bg-white p-5 shadow-[0_4px_16px_rgba(24,59,48,0.035)] sm:p-6">
    <div class="flex items-start justify-between gap-3">
      <div><h2 class="text-base font-semibold text-[#183B30]">Revenue statistics</h2><p class="mt-1 text-xs text-[#89958E]">Daily room revenue · last 7 days</p></div>
      <span class="rounded-lg bg-[#EFF5F0] px-2.5 py-1 text-xs font-medium text-[#24634B]">7 days</span>
    </div>
    <div v-if="loading" class="mt-7 h-56 animate-pulse rounded-xl bg-[#F1F5F1]" aria-label="Loading revenue chart" />
    <div v-else-if="!data?.length" class="mt-7 flex h-56 flex-col items-center justify-center rounded-xl border border-dashed border-[#DCE7DE] bg-[#FAFCFA] text-center">
      <ChartNoAxesColumnIncreasing :size="23" class="text-[#85A18E]" />
      <p class="mt-3 text-sm font-medium text-[#486254]">No revenue data available</p>
      <p class="mt-1 max-w-xs text-xs leading-5 text-[#89958E]">Revenue for the last seven days will appear here when dashboard data is connected.</p>
    </div>
    <div v-else class="mt-6">
      <div class="mb-3 flex justify-between text-xs text-[#87948C]"><span>{{ formatCurrency(minRevenue) }}</span><span>{{ formatCurrency(maxRevenue) }}</span></div>
      <div class="relative h-52 border-b border-l border-[#E8EEE9]">
        <div class="absolute inset-x-0 top-1/4 border-t border-dashed border-[#E8EEE9]" />
        <div class="absolute inset-x-0 top-2/4 border-t border-dashed border-[#E8EEE9]" />
        <div class="absolute inset-x-0 top-3/4 border-t border-dashed border-[#E8EEE9]" />
        <svg viewBox="0 0 100 100" class="absolute inset-0 h-full w-full overflow-visible" preserveAspectRatio="none" role="img" aria-label="Revenue over the last seven days">
          <polyline :points="linePoints" fill="none" stroke="#174A3A" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" />
          <circle v-for="(point, index) in points" :key="index" :cx="point.x" :cy="point.y" r="4" fill="white" stroke="#174A3A" stroke-width="2" vector-effect="non-scaling-stroke" />
        </svg>
        <div v-for="(point, index) in points" :key="`label-${index}`" class="absolute -bottom-7 -translate-x-1/2 text-[10px] text-[#87948C]" :style="{ left: `${point.x}%` }">{{ formatDate(point.date) }}</div>
      </div>
      <div class="mt-10 flex flex-wrap gap-x-4 gap-y-2"> <span v-for="(point, index) in points" :key="`value-${index}`" class="text-[10px] text-[#87948C]">{{ formatDate(point.date) }}: <b class="font-semibold text-[#486254]">{{ formatCurrency(point.revenue) }}</b></span></div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { ChartNoAxesColumnIncreasing } from 'lucide-vue-next';
import type { RevenueDay } from '../../types/dashboard';

const props = defineProps<{ data: RevenueDay[] | null; loading: boolean }>();
const points = computed(() => {
  const values = props.data ?? [];
  const max = Math.max(...values.map((item) => item.revenue), 1);
  const min = Math.min(...values.map((item) => item.revenue), 0);
  const range = max - min || 1;
  return values.map((item, index) => ({ ...item, x: values.length < 2 ? 50 : index / (values.length - 1) * 100, y: 96 - (item.revenue - min) / range * 82 }));
});
const linePoints = computed(() => points.value.map((point) => `${point.x},${point.y}`).join(' '));
const maxRevenue = computed(() => Math.max(...(props.data ?? []).map((item) => item.revenue), 0));
const minRevenue = computed(() => Math.min(...(props.data ?? []).map((item) => item.revenue), 0));
function formatCurrency(value: number) { return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value); }
function formatDate(value: string) {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(date);
}
</script>
