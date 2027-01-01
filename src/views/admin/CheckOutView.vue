<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { AlertCircle, BedDouble, CalendarCheck, CheckCheck, LogOut, RefreshCw, Search, SearchX, X } from 'lucide-vue-next';
import CheckOutConfirmDialog from '../../components/admin/CheckOutConfirmDialog.vue';
import CheckOutTable from '../../components/admin/CheckOutTable.vue';
import { reservationService } from '../../services/reservationService';
import { roomService } from '../../services/roomService';
import type { Reservation } from '../../types/reservation';

const reservations = ref<Reservation[]>([]);
const router = useRouter();
const checkedOutReservations = ref<Reservation[]>([]);
const activeTab = ref<'waiting' | 'history'>('waiting');
const loading = ref(true);
const loadError = ref('');
const searchQuery = ref('');
const paymentFilter = ref('All');
const eligibilityFilter = ref('All');
const actionTarget = ref<Reservation | null>(null);
const actionBusy = ref(false);
const checkoutSubmissionBlockedIds = ref<Set<number>>(new Set());
const currentPage = ref(1);
const itemsPerPage = ref(5);
const notice = ref('');
const noticeType = ref<'success' | 'error'>('success');
let noticeTimer: ReturnType<typeof setTimeout> | undefined;

onMounted(loadReservations);
onUnmounted(() => { if (noticeTimer) clearTimeout(noticeTimer); });

async function loadReservations(): Promise<void> {
  loading.value = true;
  loadError.value = '';
  try {
    async function listByStatus(status: 'checked_in' | 'checked_out'): Promise<Reservation[]> {
      const firstPage = await reservationService.list({ page: 1, per_page: 100, status });
      const allReservations = [...firstPage.data];
      for (let page = 2; page <= firstPage.meta.lastPage; page += 1) {
        const nextPage = await reservationService.list({ page, per_page: 100, status });
        allReservations.push(...nextPage.data);
      }
      return allReservations.filter((item) => item.status === status);
    }
    const [waiting, history] = await Promise.all([
      listByStatus('checked_in'),
      listByStatus('checked_out'),
    ]);
    reservations.value = waiting;
    checkedOutReservations.value = history;
  } catch (error) {
    loadError.value = error instanceof Error ? error.message : 'Failed to load reservations.';
  } finally {
    loading.value = false;
  }
}

const checkedInReservations = computed(() => reservations.value.filter((item) => item.status === 'checked_in'));

function isEligible(reservation: Reservation): boolean {
  return !checkoutSubmissionBlockedIds.value.has(reservation.id) &&
    reservation.status === 'checked_in' &&
    reservation.paymentStatus?.trim().toLowerCase() === 'paid' &&
    reservation.remainingAmount === 0;
}

const statistics = computed(() => ({
  checkedIn: checkedInReservations.value.length,
  ready: checkedInReservations.value.filter(isEligible).length,
  checkedOut: checkedOutReservations.value.length,
}));

const filteredReservations = computed(() => {
  const query = searchQuery.value.trim().toLowerCase();
  const source = activeTab.value === 'waiting' ? checkedInReservations.value : checkedOutReservations.value;
  return source.filter((item) => {
    const matchesSearch = !query || item.reservationCode.toLowerCase().includes(query);
    if (activeTab.value === 'history') return matchesSearch;
    const paid = item.paymentStatus?.trim().toLowerCase() === 'paid';
    const matchesPayment = paymentFilter.value === 'All' ||
      (paymentFilter.value === 'Paid' ? paid : !paid);
    const eligible = isEligible(item);
    const matchesEligibility = eligibilityFilter.value === 'All' ||
      (eligibilityFilter.value === 'Ready' ? eligible : !eligible);
    return matchesSearch && matchesPayment && matchesEligibility;
  });
});

const totalPages = computed(() => Math.max(1, Math.ceil(filteredReservations.value.length / itemsPerPage.value)));
const paginatedReservations = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage.value;
  return filteredReservations.value.slice(start, start + itemsPerPage.value);
});
const firstVisible = computed(() => filteredReservations.value.length ? (currentPage.value - 1) * itemsPerPage.value + 1 : 0);
const lastVisible = computed(() => Math.min(currentPage.value * itemsPerPage.value, filteredReservations.value.length));

watch([activeTab, searchQuery, paymentFilter, eligibilityFilter, itemsPerPage], () => { currentPage.value = 1; });
watch(totalPages, (pages) => { if (currentPage.value > pages) currentPage.value = pages; });

function clearFilters(): void {
  searchQuery.value = '';
  paymentFilter.value = 'All';
  eligibilityFilter.value = 'All';
}

function showNotice(message: string, type: 'success' | 'error' = 'success'): void {
  notice.value = message;
  noticeType.value = type;
  if (noticeTimer) clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => { notice.value = ''; }, 5000);
}

function requestCheckout(reservation: Reservation): void {
  if (!actionBusy.value && isEligible(reservation)) actionTarget.value = reservation;
}

function viewReservation(reservation: Reservation): void {
  void router.push(`/admin/reservation/${reservation.id}`);
}

function closeDialog(): void {
  if (!actionBusy.value) actionTarget.value = null;
}

async function confirmCheckout(): Promise<void> {
  const target = actionTarget.value;
  if (!target || actionBusy.value || !isEligible(target)) return;
  actionBusy.value = true;
  try {
    await reservationService.checkOut(target.reservationCode);
    checkoutSubmissionBlockedIds.value = new Set([...checkoutSubmissionBlockedIds.value, target.id]);
    actionTarget.value = null;
    const [updatedReservation, updatedRoom] = await Promise.all([
      reservationService.getById(target.id),
      roomService.getById(target.roomId),
    ]);
    if (updatedReservation.status !== 'checked_out' || !updatedReservation.checkedOutAt || !updatedRoom ||
      updatedRoom.roomStatus !== 'Available' || updatedRoom.housekeepingStatus !== 'Dirty') {
      throw new Error('The check-out request was accepted, but the backend did not confirm checked-out status, a check-out timestamp, an available room, and dirty housekeeping status. The reservation is blocked from another check-out attempt until its state is verified.');
    }
    showNotice('Guest checked out successfully.');
    await loadReservations();
    if (loadError.value) showNotice(`Guest checked out successfully, but reservations could not refresh: ${loadError.value}`, 'error');
  } catch (error) {
    if (checkoutSubmissionBlockedIds.value.has(target.id)) actionTarget.value = null;
    showNotice(error instanceof Error ? error.message : 'Check-out could not be completed. Please try again.', 'error');
  } finally {
    actionBusy.value = false;
  }
}
</script>

<template>
  <section class="min-h-full bg-[#F4F8F1] text-[#183B30]">
    <div class="mx-auto min-w-0 max-w-7xl space-y-6">
      <header>
        <h1 class="text-2xl font-bold tracking-tight text-[#0F3D2E] sm:text-3xl">Check-out Management</h1>
        <p class="mt-1 text-sm text-[#6B7280]">Manage guests who are checking out of the hotel.</p>
      </header>

      <div v-if="notice" role="status" aria-live="polite" class="flex items-start justify-between gap-3 rounded-lg border px-4 py-3 text-sm shadow-sm" :class="noticeType === 'success' ? 'border-[#CDE7D2] bg-[#F0F7F0] text-[#287A45]' : 'border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]'">
        <span>{{ notice }}</span><button type="button" aria-label="Dismiss notification" class="rounded p-0.5 opacity-70 hover:opacity-100" @click="notice = ''"><X :size="17" /></button>
      </div>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <article v-for="card in [
          { label: 'Total Checked-in Guests', value: statistics.checkedIn, icon: BedDouble, tone: 'text-[#24634B] bg-[#EFF5F0]' },
          { label: 'Ready for Check-out', value: statistics.ready, icon: CheckCheck, tone: 'text-[#16804A] bg-[#ECF8F0]' },
          { label: 'Total Checked-out', value: statistics.checkedOut, icon: LogOut, tone: 'text-[#16804A] bg-[#ECF8F0]' },
        ]" :key="card.label" class="rounded-xl border border-[#DCE6DC] bg-white p-4 shadow-[0_4px_16px_rgba(24,59,48,0.035)] sm:p-5">
          <div class="flex items-center justify-between gap-3"><p class="text-sm font-medium text-[#6B7280]">{{ card.label }}</p><span class="flex h-10 w-10 items-center justify-center rounded-xl" :class="card.tone"><component :is="card.icon" :size="19" :stroke-width="1.8" /></span></div>
          <p class="mt-4 text-2xl font-semibold tracking-tight text-[#183B30]">{{ loading || loadError ? '—' : card.value }}</p>
          <p class="mt-1 text-xs text-[#88948D]">{{ loading ? 'Loading reservations…' : loadError ? 'Reservation totals unavailable' : 'Based on current reservations' }}</p>
        </article>
      </div>

      <section class="overflow-hidden rounded-xl border border-[#DCE6DC] bg-white shadow-[0_4px_16px_rgba(24,59,48,0.035)]" aria-label="Check-out reservations">
        <div class="space-y-4 border-b border-[#E7EEE7] p-4 sm:p-5">
          <div class="flex rounded-xl bg-[#F4F8F1] p-1" role="tablist" aria-label="Check-out reservation status">
            <button id="waiting-tab" type="button" role="tab" :aria-selected="activeTab === 'waiting'" aria-controls="waiting-panel" class="min-h-10 flex-1 rounded-lg px-3 py-2 text-sm font-semibold transition-colors sm:flex-none sm:px-5" :class="activeTab === 'waiting' ? 'bg-white text-[#0F3D2E] shadow-sm' : 'text-[#52645A] hover:text-[#174A3A]'" @click="activeTab = 'waiting'">Waiting for Check-out <span class="ml-1 text-xs opacity-75">{{ checkedInReservations.length }}</span></button>
            <button id="history-tab" type="button" role="tab" :aria-selected="activeTab === 'history'" aria-controls="history-panel" class="min-h-10 flex-1 rounded-lg px-3 py-2 text-sm font-semibold transition-colors sm:flex-none sm:px-5" :class="activeTab === 'history' ? 'bg-white text-[#0F3D2E] shadow-sm' : 'text-[#52645A] hover:text-[#174A3A]'" @click="activeTab = 'history'">Checked-out History <span class="ml-1 text-xs opacity-75">{{ checkedOutReservations.length }}</span></button>
          </div>
          <div class="flex flex-wrap items-end justify-between gap-2"><div><h2 class="text-base font-semibold text-[#183B30]">{{ activeTab === 'waiting' ? 'Waiting for Check-out' : 'Checked-out History' }}</h2><p class="mt-0.5 text-xs text-[#88948D]">{{ activeTab === 'waiting' ? 'Guests currently checked in and awaiting departure.' : 'Completed check-outs recorded by the backend.' }}</p></div><span class="text-xs font-medium text-[#6B7280]">{{ filteredReservations.length }} {{ filteredReservations.length === 1 ? 'guest' : 'guests' }}</span></div>
          <div class="grid min-w-0 grid-cols-1 items-end gap-3 sm:grid-cols-2" :class="activeTab === 'waiting' ? 'xl:grid-cols-[minmax(260px,1fr)_minmax(170px,auto)_minmax(190px,auto)_auto]' : 'xl:grid-cols-[minmax(260px,1fr)_auto]'">
            <label class="relative block min-w-0"><span class="mb-1.5 block text-xs font-medium text-[#52645A]">Reservation Code</span><span class="sr-only">Search by reservation code</span><Search :size="17" class="pointer-events-none absolute left-3 top-[calc(50%+0.35rem)] -translate-y-1/2 text-[#6B7280]" /><input v-model="searchQuery" type="search" placeholder="Enter reservation code" class="w-full rounded-lg border border-[#DCE6DC] bg-white py-2.5 pl-9 pr-3 text-sm text-[#183B30] outline-none transition-shadow placeholder:text-[#9AA69E] focus:border-[#174A3A] focus:ring-2 focus:ring-[#174A3A]/15" /></label>
            <template v-if="activeTab === 'waiting'">
              <label class="flex min-w-0 flex-col gap-1.5 text-xs font-medium text-[#52645A]">Payment status<select v-model="paymentFilter" class="w-full rounded-lg border border-[#DCE6DC] bg-white px-3 py-2.5 text-sm text-[#183B30] outline-none focus:border-[#174A3A] focus:ring-2 focus:ring-[#174A3A]/15"><option>All</option><option>Paid</option><option>Pending</option></select></label>
              <label class="flex min-w-0 flex-col gap-1.5 text-xs font-medium text-[#52645A]">Checkout eligibility<select v-model="eligibilityFilter" class="w-full rounded-lg border border-[#DCE6DC] bg-white px-3 py-2.5 text-sm text-[#183B30] outline-none focus:border-[#174A3A] focus:ring-2 focus:ring-[#174A3A]/15"><option>All</option><option value="Ready">Ready</option><option value="Not Ready">Not Ready</option></select></label>
            </template>
            <button type="button" :disabled="!searchQuery && paymentFilter === 'All' && eligibilityFilter === 'All'" class="inline-flex h-[42px] items-center justify-center gap-2 rounded-lg border border-[#DCE6DC] px-3 text-sm font-medium text-[#426451] transition-colors hover:bg-[#F4F8F1] disabled:cursor-not-allowed disabled:opacity-45 sm:col-span-2 xl:col-span-1" @click="clearFilters"><X :size="15" />Clear filters</button>
          </div>
        </div>

        <div v-if="loading" class="space-y-3 p-5" aria-label="Loading check-outs" aria-live="polite"><div v-for="row in 5" :key="row" class="h-12 animate-pulse rounded-lg bg-[#F2F6F2]" /></div>
        <div v-else-if="loadError" role="alert" class="px-5 py-12 text-center"><AlertCircle :size="28" class="mx-auto text-[#B45353]" /><p class="mt-3 text-sm text-[#991B1B]">{{ loadError }}</p><button type="button" class="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#174A3A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0F3D2E]" @click="loadReservations"><RefreshCw :size="15" />Retry</button></div>
        <div v-else-if="(activeTab === 'waiting' ? checkedInReservations.length : checkedOutReservations.length) === 0" class="px-5 py-14 text-center"><CalendarCheck :size="30" class="mx-auto text-[#9BAAA0]" /><h3 class="mt-3 text-sm font-semibold text-[#183B30]">{{ activeTab === 'waiting' ? 'No checked-in guests' : 'No completed check-outs' }}</h3><p class="mt-1 text-sm text-[#6B7280]">{{ activeTab === 'waiting' ? 'Guests will appear here after they have checked in.' : 'Completed reservations will appear here after backend confirmation.' }}</p></div>
        <div v-else-if="filteredReservations.length === 0" class="px-5 py-14 text-center"><SearchX :size="30" class="mx-auto text-[#9BAAA0]" /><h3 class="mt-3 text-sm font-semibold text-[#183B30]">No matching guests</h3><p class="mt-1 text-sm text-[#6B7280]">Try changing your search or filters.</p></div>
        <template v-else>
          <div :id="activeTab === 'waiting' ? 'waiting-panel' : 'history-panel'" role="tabpanel" :aria-labelledby="activeTab === 'waiting' ? 'waiting-tab' : 'history-tab'">
            <CheckOutTable :reservations="paginatedReservations" :is-eligible="isEligible" :mode="activeTab" @checkout="requestCheckout" @view="viewReservation" />
          </div>
          <footer class="flex flex-col gap-3 border-t border-[#E7EEE7] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div class="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#6B7280]"><span>Showing <strong class="font-semibold text-[#183B30]">{{ firstVisible }}–{{ lastVisible }}</strong> of <strong class="font-semibold text-[#183B30]">{{ filteredReservations.length }}</strong></span><label class="flex items-center gap-2">Rows per page<select v-model.number="itemsPerPage" class="rounded-md border border-[#DCE6DC] bg-white px-2 py-1.5 text-xs text-[#183B30]"><option :value="5">5</option><option :value="10">10</option><option :value="20">20</option></select></label></div>
            <div class="flex items-center gap-2 self-end sm:self-auto"><button type="button" class="rounded-lg border border-[#DCE6DC] px-3 py-2 text-xs font-medium text-[#426451] hover:bg-[#F4F8F1] disabled:cursor-not-allowed disabled:opacity-40" :disabled="currentPage <= 1" @click="currentPage--">Previous</button><span class="min-w-20 text-center text-xs text-[#6B7280]">Page {{ currentPage }} of {{ totalPages }}</span><button type="button" class="rounded-lg border border-[#DCE6DC] px-3 py-2 text-xs font-medium text-[#426451] hover:bg-[#F4F8F1] disabled:cursor-not-allowed disabled:opacity-40" :disabled="currentPage >= totalPages" @click="currentPage++">Next</button></div>
          </footer>
        </template>
      </section>
    </div>
    <CheckOutConfirmDialog :open="Boolean(actionTarget)" :reservation="actionTarget" :busy="actionBusy" @cancel="closeDialog" @confirm="confirmCheckout" />
  </section>
</template>
