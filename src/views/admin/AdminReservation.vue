<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Ban, CalendarDays, CheckCircle2, Clock3, Plus, RefreshCw, SearchX } from 'lucide-vue-next';
import ReservationFilters from '../../components/reservation/ReservationFilters.vue';
import ReservationTable from '../../components/reservation/ReservationTable.vue';
import ReservationConfirmDialog from '../../components/reservation/ReservationConfirmDialog.vue';
import ReservationToast from '../../components/reservation/ReservationToast.vue';
import { useReservationStore, type ToastVariant } from '../../stores/reservationStore';
import type { PaymentStatus, Reservation, ReservationStatus } from '../../types/reservation';
import { getDisplayReservationCode } from '../../utils/reservationFormat';
import { getReservationPaths } from '../../utils/reservationPaths';

const route = useRoute();
const router = useRouter();
const store = useReservationStore();
const paths = computed(() => getReservationPaths(route.path));
const isStaffRoute = computed(() => route.path.startsWith('/staff/'));

const searchQuery = ref('');
const selectedStatus = ref<'all' | ReservationStatus>('all');
const selectedPaymentStatus = ref<'all' | PaymentStatus>('all');
const currentPage = ref(1);
const itemsPerPage = ref(10);
const cancelTarget = ref<Reservation | null>(null);
const cancelBusy = ref(false);

// Keep the store's API response intact and derive the rows shown in the table.
// The API list endpoint is still asked to filter as before, while this computed
// check makes the displayed rows respond correctly even if it returns extras.
const filteredReservations = computed(() => {
  const statusFilter = selectedStatus.value;
  const paymentFilter = selectedPaymentStatus.value;

  return store.reservations.filter((reservation) => {
    const reservationStatus = (reservation.rawStatus ?? reservation.status)
      .trim()
      .toLowerCase();
    const paymentStatus = (reservation.rawPaymentStatus ?? reservation.paymentStatus)
      .trim()
      .toLowerCase();

    return (
      (statusFilter === 'all' || reservationStatus === statusFilter) &&
      (paymentFilter === 'all' || paymentStatus === paymentFilter)
    );
  });
});

const toastMessage = ref('');
const toastVariant = ref<ToastVariant>('success');
let toastTimer: ReturnType<typeof setTimeout> | undefined;

function showToast(message: string, variant: ToastVariant = 'success'): void {
  toastMessage.value = message;
  toastVariant.value = variant;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastMessage.value = '';
  }, 4000);
}

onMounted(async () => {
  const flash = store.consumeFlashToast();
  if (flash) showToast(flash.message, flash.variant);
  await loadReservations();
});

onUnmounted(() => {
  if (toastTimer) clearTimeout(toastTimer);
});

async function loadReservations(): Promise<void> {
  await store.fetchReservations({
    page: currentPage.value,
    per_page: itemsPerPage.value,
    status: selectedStatus.value === 'all' ? undefined : selectedStatus.value,
    payment_status:
      selectedPaymentStatus.value === 'all'
        ? undefined
        : selectedPaymentStatus.value,
  });
}

async function handleSearch(): Promise<void> {
  if (store.loadingList) return;

  const code = searchQuery.value.trim();
  if (!code) {
    await handleClearSearch();
    return;
  }
  await store.lookupByCode(code);
}

async function handleClearSearch(): Promise<void> {
  searchQuery.value = '';
  currentPage.value = 1;
  await loadReservations();
}

watch([selectedStatus, selectedPaymentStatus, itemsPerPage], () => {
  if (store.lookupActive) return;
  currentPage.value = 1;
  void loadReservations();
});

function goToPage(page: number): void {
  if (page < 1 || page > store.pagination.lastPage || page === currentPage.value) {
    return;
  }
  currentPage.value = page;
  void loadReservations();
}

const statistics = computed(() => ({
  total: store.pagination.total,
  confirmed: store.reservations.filter((item) => item.status === 'confirmed' && !item.rawStatus).length,
  pending: store.reservations.filter((item) => item.status === 'pending' && !item.rawStatus).length,
  cancelled: store.reservations.filter((item) => item.status === 'cancelled' && !item.rawStatus).length,
}));

function addReservation(): void {
  void router.push(paths.value.create);
}

function viewReservation(reservation: Reservation): void {
  void router.push(paths.value.detail(reservation.id));
}

function editReservation(reservation: Reservation): void {
  void router.push(paths.value.edit(reservation.id));
}

function openPaymentOptions(reservation: Reservation): void {
  void router.push(paths.value.detail(reservation.id));
}

function requestCancel(reservation: Reservation): void {
  cancelTarget.value = reservation;
}

function closeCancelDialog(): void {
  if (!cancelBusy.value) cancelTarget.value = null;
}

async function confirmCancel(): Promise<void> {
  if (!cancelTarget.value || cancelBusy.value) return;
  cancelBusy.value = true;
  try {
    await store.cancelReservation(cancelTarget.value.id);
    cancelTarget.value = null;
    showToast('Reservation cancelled. Existing payment history is preserved.', 'success');
    if (store.lookupActive && store.lookupQuery) {
      await store.lookupByCode(store.lookupQuery);
    } else {
      await loadReservations();
    }
  } catch (error) {
    showToast(
      error instanceof Error ? error.message : 'Could not cancel this reservation.',
      'error'
    );
  } finally {
    cancelBusy.value = false;
  }
}

const cancelDialogMessage = computed(() => {
  if (!cancelTarget.value) return '';
  const code = getDisplayReservationCode(
    cancelTarget.value.reservationCode,
    cancelTarget.value.id
  );
  return `Cancel ${code} for ${cancelTarget.value.guestName}? Its reservation status will change to cancelled, and existing payment history will remain preserved.`;
});
</script>

<template>
  <section class="min-h-full bg-[#F4F8F1] text-[#183B30]">
    <div class="mx-auto max-w-[1500px] space-y-6">
      <header class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 class="mt-1 text-3xl font-bold tracking-tight text-[#0F3D2E]">
            Reservation Management
          </h1>
          <p class="mt-1 text-sm text-[#6B7280]">
            Manage and monitor all hotel reservations.
          </p>
        </div>
        <button
          type="button"
          class="inline-flex items-center justify-center gap-2 rounded-lg bg-[#174A3A] px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-[#103F31] focus:outline-none focus:ring-2 focus:ring-[#174A3A]/30 focus:ring-offset-2"
          @click="addReservation"
        >
          <Plus :size="17" /> Add Reservation
        </button>
      </header>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <article
          v-for="card in [
            { label: 'Total Reservations', value: statistics.total, sub: store.lookupActive ? 'Matching lookup result' : 'Across all pages', icon: CalendarDays, tone: 'text-[#24634B] bg-[#EFF5F0]' },
            { label: 'Confirmed', value: statistics.confirmed, sub: 'On current view', icon: CheckCircle2, tone: 'text-[#16804A] bg-[#ECF8F0]' },
            { label: 'Pending', value: statistics.pending, sub: 'On current view', icon: Clock3, tone: 'text-[#B7791F] bg-[#FFF7E8]' },
            { label: 'Cancelled', value: statistics.cancelled, sub: 'On current view', icon: Ban, tone: 'text-[#C24B4B] bg-[#FEF0F0]' },
          ]"
          :key="card.label"
          class="rounded-xl border border-[#E3EBE5] bg-white p-4 shadow-[0_4px_16px_rgba(24,59,48,0.035)] sm:p-5"
        >
          <div class="flex items-center justify-between gap-3">
            <p class="text-sm font-medium text-[#6B7280]">{{ card.label }}</p>
            <span
              class="flex h-10 w-10 items-center justify-center rounded-xl"
              :class="card.tone"
            >
              <component :is="card.icon" :size="19" :stroke-width="1.8" />
            </span>
          </div>
          <p class="mt-4 text-2xl font-semibold tracking-tight text-[#183B30]">
            {{ card.value }}
          </p>
          <p class="mt-1 text-xs text-[#88948D]">{{ card.sub }}</p>
        </article>
      </div>

      <section
        class="overflow-hidden rounded-xl border border-[#E3EBE5] bg-white shadow-[0_4px_16px_rgba(24,59,48,0.035)]"
        aria-label="Reservations"
      >
        <div class="space-y-4 border-b border-[#E7EEE7] p-4 sm:p-5">
          <div class="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 class="text-base font-semibold text-[#183B30]">
                {{ store.lookupActive ? 'Lookup Result' : 'All Reservations' }}
              </h2>
              <p class="mt-0.5 text-xs text-[#88948D]">
                {{
                  store.lookupActive
                    ? `Showing result for reservation code "${store.lookupQuery}".`
                    : 'Search by reservation code or browse the reservation list.'
                }}
              </p>
            </div>
            <span class="text-xs font-medium text-[#6B7280]">
              {{ store.pagination.total }}
              {{ store.pagination.total === 1 ? 'reservation' : 'reservations' }}
            </span>
          </div>

          <ReservationFilters
            v-model:search-query="searchQuery"
            v-model:selected-status="selectedStatus"
            v-model:selected-payment-status="selectedPaymentStatus"
            :lookup-active="store.lookupActive"
            :loading="store.loadingList"
            @search="handleSearch"
            @clear-search="handleClearSearch"
          />
        </div>

        <div
          v-if="store.loadingList"
          class="space-y-3 p-5"
          aria-label="Loading reservations"
          aria-live="polite"
        >
          <div
            v-for="row in 5"
            :key="row"
            class="h-12 animate-pulse rounded-lg bg-[#F2F6F2]"
          />
        </div>

        <div v-else-if="store.listError" role="alert" class="px-5 py-14 text-center">
          <p class="text-sm font-medium text-[#991B1B]">{{ store.listError }}</p>
          <button
            type="button"
            class="mt-4 inline-flex items-center gap-2 rounded-lg border border-[#DCE6DC] bg-white px-4 py-2 text-sm font-medium text-[#183B30] hover:bg-[#F4F8F1]"
            @click="store.lookupActive ? handleSearch() : loadReservations()"
          >
            <RefreshCw :size="15" /> Try again
          </button>
        </div>

        <div v-else-if="store.lookupActive && store.reservations.length === 0" class="px-5 py-14 text-center">
          <SearchX :size="30" class="mx-auto text-[#9BAAA0]" />
          <h3 class="mt-3 text-sm font-semibold text-[#183B30]">
            Reservation Not Found
          </h3>
          <p class="mt-1 text-sm text-[#6B7280]">
            No reservation matched code "{{ store.lookupQuery }}".
          </p>
          <button
            type="button"
            class="mt-4 rounded-lg border border-[#DCE6DC] bg-white px-4 py-2 text-sm font-medium text-[#426451] hover:bg-[#F4F8F1]"
            @click="handleClearSearch"
          >
            Clear search
          </button>
        </div>

        <div v-else-if="filteredReservations.length === 0" class="px-5 py-14 text-center">
          <CalendarDays :size="30" class="mx-auto text-[#9BAAA0]" />
          <h3 class="mt-3 text-sm font-semibold text-[#183B30]">
            {{ store.lookupActive ? 'No matching reservations' : 'No reservations found' }}
          </h3>
          <p class="mt-1 text-sm text-[#6B7280]">
            {{
              store.reservations.length > 0
                ? 'No reservations match the selected filters.'
                : selectedStatus !== 'all' || selectedPaymentStatus !== 'all'
                  ? 'Try changing your status filters.'
                  : 'Reservations will appear here when they are added.'
            }}
          </p>
        </div>

        <template v-else>
          <ReservationTable
            :reservations="filteredReservations"
            :show-payment-action="isStaffRoute"
            @view="viewReservation"
            @edit="editReservation"
            @cancel="requestCancel"
            @payment="openPaymentOptions"
          />

          <footer
            v-if="!store.lookupActive"
            class="flex flex-col gap-3 border-t border-[#E7EEE7] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
          >
            <div class="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#6B7280]">
              <span>
                Showing
                <strong class="font-semibold text-[#183B30]">
                  {{ store.pagination.from }}–{{ store.pagination.to }}
                </strong>
                of
                <strong class="font-semibold text-[#183B30]">
                  {{ store.pagination.total }}
                </strong>
              </span>
              <label class="flex items-center gap-2">
                Rows per page
                <select
                  v-model.number="itemsPerPage"
                  class="rounded-md border border-[#DCE6DC] bg-white px-2 py-1.5 text-xs text-[#183B30] focus:outline-none focus:ring-2 focus:ring-[#174A3A]/15"
                >
                  <option :value="5">5</option>
                  <option :value="10">10</option>
                  <option :value="15">15</option>
                  <option :value="20">20</option>
                </select>
              </label>
            </div>
            <div class="flex items-center gap-2 self-end sm:self-auto">
              <button
                type="button"
                class="rounded-lg border border-[#DCE6DC] px-3 py-2 text-xs font-medium text-[#426451] hover:bg-[#F4F8F1] disabled:cursor-not-allowed disabled:opacity-40"
                :disabled="store.pagination.currentPage <= 1"
                @click="goToPage(store.pagination.currentPage - 1)"
              >
                Previous
              </button>
              <span class="min-w-24 text-center text-xs text-[#6B7280]">
                Page {{ store.pagination.currentPage }} of {{ store.pagination.lastPage }}
              </span>
              <button
                type="button"
                class="rounded-lg border border-[#DCE6DC] px-3 py-2 text-xs font-medium text-[#426451] hover:bg-[#F4F8F1] disabled:cursor-not-allowed disabled:opacity-40"
                :disabled="store.pagination.currentPage >= store.pagination.lastPage"
                @click="goToPage(store.pagination.currentPage + 1)"
              >
                Next
              </button>
            </div>
          </footer>
        </template>
      </section>
    </div>

    <ReservationConfirmDialog
      :open="Boolean(cancelTarget)"
      :busy="cancelBusy"
      title="Cancel this reservation?"
      :message="cancelDialogMessage"
      confirm-label="Cancel reservation"
      cancel-label="Keep reservation"
      variant="danger"
      @cancel="closeCancelDialog"
      @confirm="confirmCancel"
    />

    <ReservationToast
      :message="toastMessage"
      :variant="toastVariant"
      @dismiss="toastMessage = ''"
    />
  </section>
</template>
