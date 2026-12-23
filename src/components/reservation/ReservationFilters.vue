<template>
  <div class="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
    <label class="relative block w-full sm:max-w-md">
      <Search :size="17" class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#88948D]" />
      <input
        :value="searchQuery"
        type="search"
        placeholder="Search reservation or guest"
        aria-label="Search reservations"
        class="w-full rounded-lg border border-[#DCE6DC] bg-white py-2.5 pl-9 pr-3 text-sm text-[#183B30] placeholder:text-[#88948D] focus:border-[#174A3A] focus:outline-none focus:ring-2 focus:ring-[#174A3A]/10"
        @input="$emit('update:searchQuery', ($event.target as HTMLInputElement).value)"
      />
    </label>
    <label class="flex items-center gap-2 text-sm text-[#6B7280]">
      <span class="whitespace-nowrap">Payment</span>
      <select :value="selectedPaymentStatus" aria-label="Filter by payment status" class="min-w-32 rounded-lg border border-[#DCE6DC] bg-white px-3 py-2.5 text-sm text-[#183B30]" @change="$emit('update:selectedPaymentStatus', ($event.target as HTMLSelectElement).value)">
        <option value="All">All payments</option><option value="Unpaid">Unpaid</option><option value="Partially paid">Partially paid</option><option value="Paid">Paid</option>
      </select>
    </label>
    <label class="flex items-center gap-2 text-sm text-[#6B7280]">
      <span class="whitespace-nowrap">Status</span>
      <select
        :value="selectedStatus"
        aria-label="Filter by reservation status"
        class="min-w-36 rounded-lg border border-[#DCE6DC] bg-white px-3 py-2.5 text-sm text-[#183B30] focus:border-[#174A3A] focus:outline-none"
        @change="$emit('update:selectedStatus', ($event.target as HTMLSelectElement).value)"
      >
        <option value="All">All statuses</option>
        <option value="Pending">Pending</option><option value="Confirmed">Confirmed</option><option value="Cancelled">Cancelled</option><option value="Checked In">Checked In</option><option value="Checked Out">Checked Out</option>
      </select>
    </label>
  </div>
</template>

<script setup lang="ts">
import { Search } from 'lucide-vue-next';

defineProps<{ searchQuery: string; selectedStatus: string; selectedPaymentStatus: string }>();
defineEmits<{ 'update:searchQuery': [value: string]; 'update:selectedStatus': [value: string]; 'update:selectedPaymentStatus': [value: string] }>();
</script>

