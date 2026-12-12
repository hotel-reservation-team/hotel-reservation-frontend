<template>
  <section class="min-w-0 rounded-2xl border border-[#E3EBE5] bg-white p-5 shadow-[0_4px_16px_rgba(24,59,48,0.035)] sm:p-6">
    <div class="flex items-start justify-between gap-3">
      <div>
        <h2 class="text-base font-semibold text-[#183B30]">Revenue statistics</h2>
        <p class="mt-1 text-xs text-[#89958E]">Daily room revenue · last 7 days</p>
      </div>
      <span class="rounded-lg bg-[#EFF5F0] px-2.5 py-1 text-xs font-medium text-[#24634B]">7 days</span>
    </div>

    <div v-if="loading" class="mt-7 h-64 animate-pulse rounded-xl bg-[#F1F5F1] sm:h-72" aria-label="Loading revenue chart" />
    <div v-else-if="!data?.length" class="mt-7 flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-[#DCE7DE] bg-[#FAFCFA] text-center sm:h-72">
      <ChartNoAxesColumnIncreasing :size="23" class="text-[#85A18E]" />
      <p class="mt-3 text-sm font-medium text-[#486254]">No revenue data available</p>
      <p class="mt-1 max-w-xs text-xs leading-5 text-[#89958E]">Revenue for the last seven days will appear here when dashboard data is connected.</p>
    </div>
    <div v-else class="mt-6">
      <div class="h-64 w-full min-w-0 sm:h-72" role="img" aria-label="Daily hotel revenue bar chart in US dollars; lower bars are light green and higher bars are dark green">
        <Bar :data="chartData" :options="chartOptions" />
      </div>
      <div class="mt-5 flex flex-wrap gap-x-4 gap-y-2">
        <span v-for="point in data" :key="point.date" class="text-[10px] text-[#87948C]">
          {{ formatDate(point.date) }}: <b class="font-semibold text-[#486254]">{{ formatCurrency(point.revenue) }}</b>
        </span>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import {
  Chart as ChartJS,
  BarController,
  BarElement,
  LinearScale,
  CategoryScale,
  Tooltip,
  type ScriptableContext,
  type ChartData,
  type ChartOptions,
} from 'chart.js';
import { Bar } from 'vue-chartjs';
import { ChartNoAxesColumnIncreasing } from 'lucide-vue-next';
import type { RevenueDay } from '../../types/dashboard';

ChartJS.register(BarController, BarElement, LinearScale, CategoryScale, Tooltip);

const props = defineProps<{ data: RevenueDay[] | null; loading: boolean }>();

const chartData = computed<ChartData<'bar'>>(() => {
  const values = props.data ?? [];
  return {
    labels: values.map((item) => formatDate(item.date)),
    datasets: [{
      label: 'Revenue',
      data: values.map((item) => item.revenue),
      backgroundColor: barColor,
      hoverBackgroundColor: barColor,
      borderRadius: 5,
      maxBarThickness: 52,
      categoryPercentage: 0.82,
      barPercentage: 0.9,
    }],
  };
});

const chartOptions: ChartOptions<'bar'> = {
  responsive: true,
  maintainAspectRatio: false,
  interaction: { mode: 'nearest', intersect: true },
  plugins: {
    legend: { display: false },
    tooltip: {
      displayColors: false,
      callbacks: {
        title: (items) => items[0]?.label ?? '',
        label: (item) => `Revenue: ${formatCurrency(Number(item.parsed.y))}`,
      },
    },
  },
  scales: {
    x: {
      grid: { display: false },
      border: { display: false },
      ticks: { color: '#87948C', maxRotation: 0, autoSkip: true },
    },
    y: {
      beginAtZero: true,
      grid: { color: '#E8EEE9' },
      border: { display: false },
      ticks: {
        color: '#87948C',
        callback: (value) => formatAxisCurrency(Number(value)),
      },
    },
  },
};

function barColor(context: ScriptableContext<'bar'>) {
  const values = context.dataset.data.map(Number).filter(Number.isFinite);
  const currentValue = Number(context.raw);
  const averageValue = values.reduce((total, value) => total + value, 0) / values.length;

  return currentValue < averageValue ? '#A5C6AE' : '#174A3A';
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
}

function formatAxisCurrency(value: number) {
  return `$${new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 }).format(value)}`;
}

function formatDate(value: string) {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(date);
}
</script>
