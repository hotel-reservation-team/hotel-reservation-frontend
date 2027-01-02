<script setup lang="ts">
import { onMounted, ref, computed } from 'vue';
import { AlertCircle, LoaderCircle, RefreshCw, Search, X } from 'lucide-vue-next';
import { useRoute, useRouter } from 'vue-router';
import { reservationService } from '../../services/reservationService';
import type { Reservation } from '../../types/reservation';

const route = useRoute();
const router = useRouter();
const reservations = ref<Reservation[]>([]);
const searchCode = ref('');
const loading = ref(true);
const searching = ref(false);
const listError = ref('');
const searchError = ref('');
const notFound = ref(false);
const detailRouteName = computed(() => route.path.startsWith('/staff/') ? 'staff-check-in-detail' : 'admin-check-in-detail');

onMounted(loadReservations);

async function loadReservations(): Promise<void> {
  loading.value = true;
  listError.value = '';
  try {
    const firstPage = await reservationService.list({ page: 1, per_page: 100, status: 'confirmed' });
    const all = [...firstPage.data];
    for (let page = 2; page <= firstPage.meta.lastPage; page += 1) {
      all.push(...(await reservationService.list({ page, per_page: 100, status: 'confirmed' })).data);
    }
    reservations.value = all.filter((item) => item.status === 'confirmed');
  } catch (error) {
    listError.value = error instanceof Error ? error.message : 'Failed to load reservations.';
  } finally {
    loading.value = false;
  }
}

async function searchReservation(): Promise<void> {
  if (searching.value) return;
  const code = searchCode.value.trim();
  if (!code) return;
  searching.value = true;
  searchError.value = '';
  notFound.value = false;
  try {
    const found = await reservationService.lookupByCode(code);
    await router.push({ name: detailRouteName.value, params: { id: found.id } });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to search reservations. Please try again.';
    if (/not found/i.test(message)) notFound.value = true;
    else searchError.value = message;
  } finally {
    searching.value = false;
  }
}

function clearSearch(): void {
  searchCode.value = '';
  searchError.value = '';
  notFound.value = false;
}

function formatDate(value?: string | null): string {
  if (!value) return '-';
  const day = value.slice(0, 10);
  const date = new Date(day + 'T00:00:00');
  return Number.isNaN(date.getTime()) ? '-' : date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}
function formatMoney(value?: number): string {
  if (value === undefined || value === null) return '-';
  return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(value);
}
function depositPaid(item: Reservation): number {
  return Math.max(0, item.depositAmount - item.depositDue);
}
</script>

<template>
  <section class="min-h-full bg-[#F4F8F1] text-[#183B30]">
    <div class="mx-auto min-w-0 max-w-7xl space-y-6">
      <header>
        <h1 class="text-2xl font-bold tracking-tight text-[#0F3D2E] sm:text-3xl">Check-in</h1>
        <p class="mt-1 text-sm text-[#6B7280]">Review confirmed reservations and open a reservation to complete check-in.</p>
      </header>

      <section class="rounded-xl border border-[#DCE6DC] bg-white p-4 shadow-sm sm:p-5" aria-labelledby="reservation-search-title">
        <h2 id="reservation-search-title" class="font-semibold text-[#0F3D2E]">Search by reservation code</h2>
        <form class="mt-3 flex flex-col gap-3 sm:flex-row" @submit.prevent="searchReservation">
          <label class="sr-only" for="reservation-code">Reservation code</label>
          <div class="relative min-w-0 flex-1"><Search :size="17" class="absolute left-3 top-1/2 -translate-y-1/2 text-[#6B7280]" /><input id="reservation-code" v-model="searchCode" :disabled="searching" placeholder="Enter reservation code" class="h-11 w-full rounded-lg border border-[#D1D5DB] pl-10 pr-3 text-sm outline-none focus:border-[#174A3A] focus:ring-2 focus:ring-[#174A3A]/15" /></div>
          <button type="submit" :disabled="searching || !searchCode.trim()" class="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#174A3A] px-5 text-sm font-semibold text-white disabled:opacity-60"><LoaderCircle v-if="searching" :size="16" class="animate-spin" /><Search v-else :size="16" />Search</button>
          <button v-if="searchError || notFound" type="button" class="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-[#DCE6DC] px-4 text-sm text-[#426451]" @click="clearSearch"><X :size="16" />Clear</button>
        </form>
        <p v-if="searchError" role="alert" class="mt-3 text-sm text-[#991B1B]">{{ searchError }}</p>
        <p v-else-if="notFound" role="status" class="mt-3 text-sm text-[#426451]">No reservation was found for that code. Check the code and try again.</p>
      </section>

      <section class="overflow-hidden rounded-xl border border-[#DCE6DC] bg-white shadow-sm" aria-labelledby="checkin-list-title">
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7EEE7] p-4 sm:p-5">
          <div><h2 id="checkin-list-title" class="font-semibold text-[#0F3D2E]">Reservations ready for check-in</h2><p class="mt-1 text-xs text-[#6B7280]">Confirmed reservations. The backend performs final eligibility validation.</p></div>
          <button type="button" :disabled="loading" class="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#DCE6DC] px-3 text-sm font-medium text-[#426451] hover:bg-[#F4F8F1] disabled:opacity-60" @click="loadReservations"><LoaderCircle v-if="loading" :size="15" class="animate-spin" /><RefreshCw v-else :size="15" />Refresh</button>
        </div>
        <div v-if="loading" role="status" class="p-8 text-center text-sm text-[#6B7280]"><LoaderCircle :size="20" class="mx-auto mb-2 animate-spin text-[#174A3A]" />Loading reservations...</div>
        <div v-else-if="listError" role="alert" class="flex gap-2 p-5 text-sm text-[#991B1B]"><AlertCircle :size="18" class="shrink-0" />{{ listError }}</div>
        <div v-else-if="!reservations.length" class="p-8 text-center text-sm text-[#6B7280]">No confirmed reservations are available for check-in.</div>
        <div v-else class="overflow-x-auto">
          <table class="w-full min-w-[960px] table-fixed text-center text-sm">
            <colgroup><col class="w-[15%]" /><col class="w-[18%]" /><col class="w-[9%]" /><col class="w-[12%]" /><col class="w-[12%]" /><col class="w-[12%]" /><col class="w-[9%]" /><col class="w-[13%]" /></colgroup>
            <thead class="border-b border-[#E7EEE7] bg-[#F8FAF7] text-xs font-semibold uppercase tracking-wide text-[#6B7280]"><tr><th scope="col" class="px-3 py-3 sm:px-4">Reservation Code</th><th scope="col" class="px-3 py-3 sm:px-4">Guest</th><th scope="col" class="px-3 py-3 sm:px-4">Room</th><th scope="col" class="px-3 py-3 sm:px-4">Check-in Date</th><th scope="col" class="px-3 py-3 sm:px-4">Check-out Date</th><th scope="col" class="px-3 py-3 sm:px-4">Deposit Paid</th><th scope="col" class="px-3 py-3 sm:px-4">Remaining</th><th scope="col" class="px-3 py-3 sm:px-4">Action</th></tr></thead>
            <tbody class="divide-y divide-[#EEF2EE]"><tr v-for="item in reservations" :key="item.id" class="hover:bg-[#F8FAF7]"><td class="break-words px-3 py-3 font-semibold text-[#174A3A] [overflow-wrap:anywhere] sm:px-4">{{ item.reservationCode }}</td><td class="break-words px-3 py-3 [overflow-wrap:anywhere] sm:px-4">{{ item.guestName }}</td><td class="break-words px-3 py-3 sm:px-4">{{ item.roomNumber }}</td><td class="whitespace-nowrap px-3 py-3 text-[#52645A] tabular-nums sm:px-4">{{ formatDate(item.checkIn) }}</td><td class="whitespace-nowrap px-3 py-3 text-[#52645A] tabular-nums sm:px-4">{{ formatDate(item.checkOut) }}</td><td class="whitespace-nowrap px-3 py-3 tabular-nums sm:px-4">{{ formatMoney(depositPaid(item)) }}</td><td class="whitespace-nowrap px-3 py-3 tabular-nums sm:px-4">{{ formatMoney(item.remainingAmount) }}</td><td class="px-3 py-3 sm:px-4"><button type="button" class="inline-flex items-center justify-center rounded-lg bg-[#174A3A] px-3 py-2 text-xs font-semibold text-white hover:bg-[#0F3D2E]" @click="router.push({ name: detailRouteName, params: { id: item.id } })">Check-in</button></td></tr></tbody>
          </table>
        </div>
      </section>
    </div>
  </section>
</template>