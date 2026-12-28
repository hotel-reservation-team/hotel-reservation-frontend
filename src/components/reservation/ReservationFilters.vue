<template>
  <div class="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between">
    <form
      class="flex w-full items-center gap-2 sm:max-w-md"
      @submit.prevent="$emit('search')"
    >
      <label class="relative block flex-1">
        <Search
          :size="17"
          class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#88948D]"
        />
        <input
          :value="searchQuery"
          type="search"
          placeholder="Search by reservation code"
          aria-label="Search by reservation code"
          class="w-full rounded-lg border border-[#DCE6DC] bg-white py-2.5 pl-9 pr-3 text-sm text-[#183B30] placeholder:text-[#88948D] focus:border-[#174A3A] focus:outline-none focus:ring-2 focus:ring-[#174A3A]/10"
          @input="onSearchInput"
        />
      </label>
      <button
        type="submit"
        :disabled="loading"
        class="shrink-0 rounded-lg bg-[#174A3A] px-3.5 py-2.5 text-sm font-medium text-white transition hover:bg-[#103F31] disabled:cursor-not-allowed disabled:opacity-60"
      >
        Search
      </button>
      <button
        v-if="lookupActive || searchQuery"
        type="button"
        :disabled="loading"
        class="shrink-0 rounded-lg border border-[#DCE6DC] bg-white px-3 py-2.5 text-sm font-medium text-[#426451] transition hover:bg-[#F4F8F1] disabled:opacity-50"
        @click="$emit('clearSearch')"
      >
        Clear
      </button>
    </form>

    <div class="flex flex-wrap items-center gap-3">
      <label class="flex items-center gap-2 text-sm text-[#6B7280]">
        <span class="whitespace-nowrap">Payment</span>
        <select
          :value="selectedPaymentStatus"
          :disabled="lookupActive"
          aria-label="Filter by payment status"
          class="min-w-36 rounded-lg border border-[#DCE6DC] bg-white px-3 py-2.5 text-sm text-[#183B30] focus:border-[#174A3A] focus:outline-none disabled:cursor-not-allowed disabled:bg-[#F4F8F1]"
          @change="onPaymentStatusChange"
        >
          <option value="all">All payments</option>
          <option value="unpaid">Unpaid</option>
          <option value="partially_paid">Partially Paid</option>
          <option value="paid">Paid</option>
        </select>
      </label>
      <label class="flex items-center gap-2 text-sm text-[#6B7280]">
        <span class="whitespace-nowrap">Status</span>
        <select
          :value="selectedStatus"
          :disabled="lookupActive"
          aria-label="Filter by reservation status"
          class="min-w-36 rounded-lg border border-[#DCE6DC] bg-white px-3 py-2.5 text-sm text-[#183B30] focus:border-[#174A3A] focus:outline-none disabled:cursor-not-allowed disabled:bg-[#F4F8F1]"
            @change="onStatusChange"
        >
          <option value="all">All statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </label>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Search } from 'lucide-vue-next';
import type { PaymentStatus, ReservationStatus } from '../../types/reservation';

const props = defineProps<{
  searchQuery: string;
  selectedStatus: 'all' | ReservationStatus;
  selectedPaymentStatus: 'all' | PaymentStatus;
  lookupActive?: boolean;
  loading?: boolean;
}>();

const emit = defineEmits<{
  'update:searchQuery': [value: string];
  'update:selectedStatus': [value: 'all' | ReservationStatus];
  'update:selectedPaymentStatus': [value: 'all' | PaymentStatus];
  search: [];
  clearSearch: [];
}>();

function onSearchInput(event: Event): void {
  const value = (event.target as HTMLInputElement).value;
  emit('update:searchQuery', value);
  if (!value.trim() && props.lookupActive) {
    emit('clearSearch');
  }
}

function onPaymentStatusChange(event: Event): void {
  emit(
    'update:selectedPaymentStatus',
    (event.target as HTMLSelectElement).value as 'all' | PaymentStatus
  );
}

function onStatusChange(event: Event): void {
  emit(
    'update:selectedStatus',
    (event.target as HTMLSelectElement).value as 'all' | ReservationStatus
  );
}
</script>
