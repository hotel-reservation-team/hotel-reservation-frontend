<script setup lang="ts">
defineProps<{
  nights: number;
  nightlyRate: number;
  totalPrice: number;
}>();

function formatCurrency(value: number): string {
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
}
</script>

<template>
  <aside
    class="rounded-xl border border-[#DCE6DC] bg-[#F4F8F1] p-5 sm:p-6"
    aria-label="Estimated price summary"
  >
    <p class="text-[11px] font-semibold uppercase tracking-wider text-[#56806A]">
      Price summary
    </p>
    <div class="mt-4 grid grid-cols-[1fr_auto] gap-x-4 gap-y-3 text-sm">
      <div class="contents">
        <span class="text-[#6B7280]">Number of nights</span>
        <span class="text-right font-medium text-[#183B30]">{{ nights }}</span>
      </div>
      <div class="contents">
        <span class="text-[#6B7280]">Nightly rate</span>
        <span class="text-right font-medium text-[#183B30]">{{ formatCurrency(nightlyRate) }}</span>
      </div>
      <div class="col-span-2 flex w-full items-baseline justify-between gap-3 border-t border-[#DCE6DC] pt-3 text-[#183B30]">
        <span class="font-semibold">Estimated total</span>
        <span class="text-right text-base font-bold">{{ formatCurrency(totalPrice) }}</span>
      </div>
    </div>
    
  </aside>
</template>
