<template>
  <section class="rounded-2xl border border-[#E3EBE5] bg-white p-5 shadow-[0_4px_16px_rgba(24,59,48,0.035)] sm:p-6">
    <div class="flex items-start justify-between gap-3">
      <div><h2 class="text-base font-semibold text-[#183B30]">Room occupancy</h2>
        <p class="mt-1 text-xs text-[#89958E]">Live room availability overview</p>
      </div>
      <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFF5F0] text-[#24634B]"><BedDouble :size="19" /></span>
    </div>
    <div v-if="loading" class="mt-6 space-y-4" aria-label="Loading room occupancy">
      <div class="h-20 animate-pulse rounded-xl bg-[#F1F5F1]" />
      <div v-for="item in 4" :key="item" class="h-8 animate-pulse rounded-lg bg-[#F1F5F1]" />
    </div>
    <template v-else-if="occupancy">
      <div class="mt-6 flex items-center gap-3 rounded-xl bg-[#F6F9F6] p-3 sm:gap-5 sm:p-4">
        <div class="relative grid h-16 w-16 shrink-0 place-items-center rounded-full sm:h-[76px] sm:w-[76px]" :style="ringStyle">
          <div class="grid h-12 w-12 place-items-center rounded-full bg-white text-center sm:h-[58px] sm:w-[58px]">
            <span class="text-base font-bold text-[#183B30]">{{ occupancyPercent }}%</span>
          </div>
        </div>
        <div>
          <p class="text-sm font-semibold text-[#183B30]">{{ number(occupancy.occupiedRooms) }} / {{ number(occupancy.totalRooms) }} 
            rooms occupied</p>
          <p class="mt-1 text-xs text-[#7C8A82]">Current occupancy rate</p></div>
      </div>
      <div class="mt-5 grid grid-cols-2 gap-x-3 gap-y-4 sm:gap-x-4">
        <div v-for="row in rows" :key="row.label" class="flex items-center gap-2.5">
          <span class="h-2.5 w-2.5 shrink-0 rounded-full" :class="row.dot" />
          <span class="min-w-0 flex-1 text-xs text-[#6B7280]">{{ row.label }}</span>
          <span class="text-sm font-semibold text-[#183B30]">{{ number(row.value) }}</span>
        </div>
      </div>
    </template>
    <div v-else class="mt-6 flex min-h-[220px] flex-col items-center justify-center rounded-xl border border-dashed border-[#DCE7DE] bg-[#FAFCFA] px-5 text-center">
      <BedDouble :size="23" class="text-[#85A18E]" />
      <p class="mt-3 text-sm font-medium text-[#486254]">Occupancy data unavailable</p>
      <p class="mt-1 max-w-xs text-xs leading-5 text-[#89958E]">Room counts will appear once the dashboard API response is mapped.</p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { BedDouble } from 'lucide-vue-next';
import type { RoomOccupancy as Occupancy } from '../../types/dashboard';

const props = defineProps<{ occupancy: Occupancy | null; loading: boolean }>();
const occupancyPercent = computed(() => {
  if (!props.occupancy?.totalRooms) return 0;
  return Math.round(props.occupancy.occupiedRooms / props.occupancy.totalRooms * 100);
});
const ringStyle = computed(() => ({ background: `conic-gradient(#237251 ${occupancyPercent.value}%, #E3EBE5 ${occupancyPercent.value}% 100%)` }));
const rows = computed(() => props.occupancy ? [
  { label: 'Total Rooms', value: props.occupancy.totalRooms, dot: 'bg-[#809B88]' },
  { label: 'Occupied', value: props.occupancy.occupiedRooms, dot: 'bg-[#237251]' },
  { label: 'Available', value: props.occupancy.availableRooms, dot: 'bg-[#A5C6AE]' },
  { label: 'Ready for Check-in', value: props.occupancy.readyForCheckIn, dot: 'bg-[#4F9C76]' },
  { label: 'Offline Rooms', value: props.occupancy.offlineRooms, dot: 'bg-[#A8B0AA]' },
  { label: 'Sellable Rooms', value: props.occupancy.sellableRooms, dot: 'bg-[#C8AD63]' },
] : []);
function number(value: number) { return new Intl.NumberFormat().format(value); }
</script>
