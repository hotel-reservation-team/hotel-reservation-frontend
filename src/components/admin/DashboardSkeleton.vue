<template>
  <div class="space-y-6" aria-label="Loading dashboard" role="status">
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div v-for="item in 8" :key="item" class="h-36 animate-pulse rounded-2xl
       border border-[#E3EBE5] bg-white" />
    </div>
    <div class="grid grid-cols-1 gap-5 xl:grid-cols-[1.55fr_1fr]">
      <div class="h-[340px] animate-pulse rounded-2xl border border-[#E3EBE5] bg-white" />
      <div class="h-[340px] animate-pulse rounded-2xl border border-[#E3EBE5] bg-white" />
    </div>
    <div class="h-[320px] animate-pulse rounded-2xl border border-[#E3EBE5] bg-white" />
    <span class="sr-only">Loading dashboard data</span>
  </div>
</template>
