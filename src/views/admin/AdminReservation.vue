<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { Ban, CalendarDays, CheckCircle2, Clock3, Plus, SearchX, XCircle } from 'lucide-vue-next';
import ReservationFilters from '../../components/reservation/ReservationFilters.vue';
import ReservationTable from '../../components/reservation/ReservationTable.vue';
import type { Reservation } from '../../types/reservation';
import { reservationService } from '../../services/reservationService';
import ReservationConfirmDialog from '../../components/reservation/ReservationConfirmDialog.vue';

const router = useRouter();
const reservations = ref<Reservation[]>([]);
const loading = ref(true);
const loadError = ref('');
const searchQuery = ref('');
const selectedStatus = ref('All');
const selectedPaymentStatus = ref('All');
const actionTarget = ref<Reservation | null>(null);
const actionKind = ref<'cancel' | 'delete'>('cancel');
const actionBusy = ref(false);
const currentPage = ref(1);
const itemsPerPage = ref(5);
const notice = ref('');
let noticeTimer: ReturnType<typeof setTimeout> | undefined;

onMounted(loadReservations);
onUnmounted(() => {
  if (noticeTimer) clearTimeout(noticeTimer);
});

async function loadReservations(): Promise<void> {
  loading.value = true;
  loadError.value = '';
  try {
    reservations.value = await reservationService.getAll();
  } catch (error) {
    loadError.value = error instanceof Error ? error.message : 'Failed to load reservations.';
  } finally {
    loading.value = false;
  }
}

const statistics = computed(() => ({
  total: reservations.value.length,
  confirmed: reservations.value.filter((item) => item.status === 'Confirmed').length,
  pending: reservations.value.filter((item) => item.status === 'Pending').length,
  cancelled: reservations.value.filter((item) => item.status === 'Cancelled').length,
}));

const filteredReservations = computed(() => {
  const query = searchQuery.value.trim().toLowerCase();
  return reservations.value.filter((item) => {
    const code = (item.reservationCode || `RES-${String(item.id).padStart(4, '0')}`).toLowerCase();
    const matchesQuery = !query || String(item.id).includes(query.replace(/^#?(res-)?0*/, '')) ||
      code.includes(query) || item.guestName.toLowerCase().includes(query);
  return matchesQuery && (selectedStatus.value === 'All' || item.status === selectedStatus.value) &&
    (selectedPaymentStatus.value === 'All' || item.paymentStatus === selectedPaymentStatus.value);
  });
});

const totalPages = computed(() => Math.max(1, Math.ceil(filteredReservations.value.length / itemsPerPage.value)));
const paginatedReservations = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage.value;
  return filteredReservations.value.slice(start, start + itemsPerPage.value);
});
const firstVisible = computed(() => filteredReservations.value.length ? (currentPage.value - 1) * itemsPerPage.value + 1 : 0);
const lastVisible = computed(() => Math.min(currentPage.value * itemsPerPage.value, filteredReservations.value.length));

watch([searchQuery, selectedStatus, selectedPaymentStatus, itemsPerPage], () => { currentPage.value = 1; });
watch(totalPages, (pages) => { if (currentPage.value > pages) currentPage.value = pages; });

function showNotice(message: string): void {
  notice.value = message;
  if (noticeTimer) clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => { notice.value = ''; }, 4000);
}

function addReservation(): void {
  if (router.hasRoute('reservation-create')) {
    void router.push({ name: 'reservation-create' });
    return;
  }
  showNotice('The Create Reservation page and route have not been added yet.');
}

function viewReservation(reservation: Reservation): void {
  void router.push(`/admin/reservation/${reservation.id}`);
}

function editReservation(reservation: Reservation): void {
  void router.push(`/admin/reservation/${reservation.id}/edit`);
}

function requestAction(reservation: Reservation, kind: 'cancel' | 'delete'): void {
  actionTarget.value = reservation;
  actionKind.value = kind;
}

function closeAction(): void {
  if (!actionBusy.value) actionTarget.value = null;
}

async function confirmAction(): Promise<void> {
  if (!actionTarget.value || actionBusy.value) return;
  actionBusy.value = true;
  try {
    if (actionKind.value === 'cancel') {
      await reservationService.cancel(actionTarget.value.id);
      showNotice('Reservation cancelled. Any recorded payments remain in its history.');
    } else {
      if (actionTarget.value.payments?.length) throw new Error('This reservation has payment records and cannot be deleted.');
      await reservationService.delete(actionTarget.value.id);
      showNotice('Reservation deleted successfully.');
    }
    actionTarget.value = null;
    await loadReservations();
  } catch (error) {
    showNotice(error instanceof Error ? error.message : 'Reservation action failed.');
  } finally { actionBusy.value = false; }
}
</script>

<template>
  <section class="min-h-full bg-[#F4F8F1] text-[#183B30]">
    <div class="mx-auto max-w-[1500px] space-y-6">
      <header class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          
          <h1 class="mt-1 text-3xl font-bold tracking-tight text-[#0F3D2E]">Reservation Management</h1>
          <p class="mt-1 text-sm text-[#6B7280]">Manage and monitor all hotel reservations.</p>
        </div>
        <button type="button" class="inline-flex items-center justify-center gap-2 rounded-lg bg-[#174A3A] px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-[#103F31] focus:outline-none focus:ring-2 focus:ring-[#174A3A]/30 focus:ring-offset-2" @click="addReservation">
          <Plus :size="17" /> Add Reservation
        </button>
      </header>

      <div v-if="notice" role="status" class="flex items-start justify-between gap-3 rounded-lg border border-[#DCE6DC] bg-white px-4 py-3 text-sm text-[#426451] shadow-sm">
        <span>{{ notice }}</span><button type="button" aria-label="Dismiss message" class="rounded p-0.5 text-[#88948D] hover:text-[#183B30]" @click="notice = ''"><XCircle :size="17" /></button>
      </div>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <article v-for="card in [
          { label: 'Total Reservations', value: statistics.total, icon: CalendarDays, tone: 'text-[#24634B] bg-[#EFF5F0]' },
          { label: 'Confirmed', value: statistics.confirmed, icon: CheckCircle2, tone: 'text-[#16804A] bg-[#ECF8F0]' },
          { label: 'Pending', value: statistics.pending, icon: Clock3, tone: 'text-[#B7791F] bg-[#FFF7E8]' },
          { label: 'Cancelled', value: statistics.cancelled, icon: Ban, tone: 'text-[#C24B4B] bg-[#FEF0F0]' },
        ]" :key="card.label" class="rounded-xl border border-[#E3EBE5] bg-white p-4 shadow-[0_4px_16px_rgba(24,59,48,0.035)] sm:p-5">
          <div class="flex items-center justify-between gap-3"><p class="text-sm font-medium text-[#6B7280]">{{ card.label }}</p><span class="flex h-10 w-10 items-center justify-center rounded-xl" :class="card.tone"><component :is="card.icon" :size="19" :stroke-width="1.8" /></span></div>
          <p class="mt-4 text-2xl font-semibold tracking-tight text-[#183B30]">{{ card.value }}</p>
          <p class="mt-1 text-xs text-[#88948D]">Based on current reservations</p>
        </article>
      </div>

      <section class="overflow-hidden rounded-xl border border-[#E3EBE5] bg-white shadow-[0_4px_16px_rgba(24,59,48,0.035)]" aria-label="Reservations">
        <div class="space-y-4 border-b border-[#E7EEE7] p-4 sm:p-5">
          <div class="flex flex-wrap items-end justify-between gap-2">
            <div><h2 class="text-base font-semibold text-[#183B30]">All Reservations</h2><p class="mt-0.5 text-xs text-[#88948D]">Search and review guest stays.</p></div>
            <span class="text-xs font-medium text-[#6B7280]">{{ filteredReservations.length }} {{ filteredReservations.length === 1 ? 'reservation' : 'reservations' }}</span>
          </div>
          <ReservationFilters v-model:search-query="searchQuery" v-model:selected-status="selectedStatus" v-model:selected-payment-status="selectedPaymentStatus" />
        </div>

        <div v-if="loading" class="space-y-3 p-5" aria-label="Loading reservations" aria-live="polite">
          <div v-for="row in 5" :key="row" class="h-12 animate-pulse rounded-lg bg-[#F2F6F2]" />
        </div>
        <div v-else-if="loadError" role="alert" class="px-5 py-14 text-center text-sm text-[#B45353]">
          {{ loadError }}
        </div>
        <div v-else-if="reservations.length === 0" class="px-5 py-14 text-center">
          <CalendarDays :size="30" class="mx-auto text-[#9BAAA0]" /><h3 class="mt-3 text-sm font-semibold text-[#183B30]">No reservations yet</h3><p class="mt-1 text-sm text-[#6B7280]">Reservations will appear here when they are added.</p>
        </div>
        <div v-else-if="filteredReservations.length === 0" class="px-5 py-14 text-center">
          <SearchX :size="30" class="mx-auto text-[#9BAAA0]" /><h3 class="mt-3 text-sm font-semibold text-[#183B30]">No matching reservations</h3><p class="mt-1 text-sm text-[#6B7280]">Try changing your search or status filter.</p>
        </div>
        <template v-else>
          <ReservationTable :reservations="paginatedReservations" @view="viewReservation" @edit="editReservation" @cancel="requestAction($event, 'cancel')" @delete="requestAction($event, 'delete')" />
          <footer class="flex flex-col gap-3 border-t border-[#E7EEE7] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div class="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#6B7280]">
              <span>Showing <strong class="font-semibold text-[#183B30]">{{ firstVisible }}–{{ lastVisible }}</strong> of <strong class="font-semibold text-[#183B30]">{{ filteredReservations.length }}</strong></span>
              <label class="flex items-center gap-2">Rows per page<select v-model.number="itemsPerPage" class="rounded-md border border-[#DCE6DC] bg-white px-2 py-1.5 text-xs text-[#183B30] focus:outline-none focus:ring-2 focus:ring-[#174A3A]/15"><option :value="5">5</option><option :value="10">10</option><option :value="20">20</option></select></label>
            </div>
            <div class="flex items-center gap-2 self-end sm:self-auto">
              <button type="button" class="rounded-lg border border-[#DCE6DC] px-3 py-2 text-xs font-medium text-[#426451] hover:bg-[#F4F8F1] disabled:cursor-not-allowed disabled:opacity-40" :disabled="currentPage <= 1" @click="currentPage--">Previous</button>
              <span class="min-w-20 text-center text-xs text-[#6B7280]">Page {{ currentPage }} of {{ totalPages }}</span>
              <button type="button" class="rounded-lg border border-[#DCE6DC] px-3 py-2 text-xs font-medium text-[#426451] hover:bg-[#F4F8F1] disabled:cursor-not-allowed disabled:opacity-40" :disabled="currentPage >= totalPages" @click="currentPage++">Next</button>
            </div>
          </footer>
        </template>
      </section>
    </div>
    <ReservationConfirmDialog
      :open="Boolean(actionTarget)"
      :busy="actionBusy"
      :title="actionKind === 'cancel' ? 'Cancel this reservation?' : 'Delete this reservation?'"
      :message="actionKind === 'cancel' ? `Cancel #RES-${String(actionTarget?.id ?? '').padStart(4, '0')} for ${actionTarget?.guestName}? The 30% deposit is non-refundable; payment history will be preserved.` : `Permanently delete #RES-${String(actionTarget?.id ?? '').padStart(4, '0')}? This is only allowed when no payment records exist.`"
      :confirm-label="actionKind === 'cancel' ? 'Cancel reservation' : 'Delete reservation'"
      :cancel-label="actionKind === 'cancel' ? 'Keep reservation' : 'Keep reservation'"
      @cancel="closeAction"
      @confirm="confirmAction"
    />
  </section>
</template>
