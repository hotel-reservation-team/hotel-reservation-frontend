<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import {
  ArrowLeft,
  Ban,
  BedDouble,
  CalendarDays,
  ClipboardList,
  CreditCard,
  Pencil,
  Trash2,
  UserRound,
} from 'lucide-vue-next';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import { reservationService } from '../../services/reservationService';
import { roomService } from '../../services/roomService';
import { roomTypeService } from '../../services/roomTypeService';
import type { Reservation } from '../../types/reservation';
import ReservationConfirmDialog from './ReservationConfirmDialog.vue';
import ReservationStatus from './ReservationStatus.vue';
import ReservationToast from './ReservationToast.vue';

const route = useRoute();
const router = useRouter();
const reservation = ref<Reservation | null>(null);
const roomImageUrl = ref('');
const loading = ref(true);
const loadError = ref('');
const confirmationOpen = ref(false);
const deleteConfirmationOpen = ref(false);
const toast = ref('');
const actionBusy = ref(false);
const paymentModal = ref<'deposit' | 'remaining' | null>(null);
const paymentMethod = ref<'cash' | 'bank_transfer'>('cash');
const transactionReference = ref('');
const actionError = ref('');

const nights = computed(() => {
  if (!reservation.value) return 0;

  const checkIn = Date.parse(`${reservation.value.checkIn}T00:00:00Z`);
  const checkOut = Date.parse(`${reservation.value.checkOut}T00:00:00Z`);
  return Math.max(0, Math.round((checkOut - checkIn) / 86_400_000));
});

const nightlyRate = computed(() => {
  if (reservation.value?.nightlyRate) return reservation.value.nightlyRate;
  return nights.value ? (reservation.value?.totalPrice ?? 0) / nights.value : 0;
});
const depositPaid = computed(() => reservation.value?.payments?.filter((payment) => payment.type.toLowerCase().includes('deposit')).reduce((sum, payment) => sum + payment.amount, 0) ?? 0);

onMounted(async () => {
  await refreshReservation();
});

async function refreshReservation(): Promise<void> {
  try {
    reservation.value = await reservationService.getById(route.params.id);
    roomImageUrl.value = '';
    if (reservation.value.roomId) {
      try {
        const room = await roomService.getById(reservation.value.roomId);
        if (room) {
          const roomType = await roomTypeService.getById(room.roomTypeId);
          roomImageUrl.value = roomType.imageUrl;
        }
      } catch {
        // Keep the room image placeholder when related image data is unavailable.
      }
    }
    loadError.value = '';
  } catch (error) {
    loadError.value = error instanceof Error ? error.message : 'Could not load this reservation.';
  } finally {
    loading.value = false;
  }
}

let toastTimer: ReturnType<typeof setTimeout> | undefined;

onUnmounted(() => {
  if (toastTimer) clearTimeout(toastTimer);
});

function formatDate(value: string): string {
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T00:00:00`)
    : new Date(value);
  if (Number.isNaN(date.getTime())) return 'Date unavailable';

  return new Intl.DateTimeFormat(undefined, {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

function formatPrice(value: number): string {
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
}

async function confirmCancellation(): Promise<void> {
  if (!reservation.value) return;
  actionBusy.value = true;
  actionError.value = '';
  try {
    await reservationService.cancel(reservation.value.id);
    confirmationOpen.value = false;
    toast.value = 'Reservation cancelled successfully.';
    await refreshReservation();
  } catch (error) {
    actionError.value = error instanceof Error ? error.message : 'Could not cancel this reservation.';
  } finally { actionBusy.value = false; }
  if (toastTimer) clearTimeout(toastTimer);
  if (toast.value) toastTimer = setTimeout(() => { toast.value = ''; }, 4000);
}

async function recordPayment(): Promise<void> {
  if (!reservation.value || actionBusy.value) return;
  actionBusy.value = true;
  actionError.value = '';
  try {
    if (paymentModal.value === 'deposit') {
      await reservationService.recordDeposit(reservation.value.id, paymentMethod.value, transactionReference.value);
      toast.value = 'Deposit payment recorded.';
    } else {
      await reservationService.recordRemainingPayment(reservation.value.id, paymentMethod.value, transactionReference.value);
      toast.value = 'Remaining payment recorded.';
    }
    paymentModal.value = null;
    transactionReference.value = '';
    await refreshReservation();
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.value = ''; }, 4000);
  } catch (error) {
    actionError.value = error instanceof Error ? error.message : 'Could not record the payment.';
  } finally { actionBusy.value = false; }
}

async function deleteReservation(): Promise<void> {
  if (!reservation.value || reservation.value.payments?.length) return;
  actionBusy.value = true;
  try {
    await reservationService.delete(reservation.value.id);
    deleteConfirmationOpen.value = false;
    await router.replace('/admin/reservation');
  } catch (error) {
    actionError.value = error instanceof Error ? error.message : 'Could not delete this reservation.';
  } finally { actionBusy.value = false; }
}
</script>

<template>
  <section class="min-h-full bg-[#F4F8F1] text-[#183B30]">
    <div class="mx-auto max-w-6xl space-y-5">
      <nav aria-label="Breadcrumb" class="text-xs text-[#88948D]">
        <RouterLink to="/admin/dashboard" class="hover:text-[#174A3A]">
          Dashboard
        </RouterLink>
        <span class="mx-2">/</span>
        <RouterLink to="/admin/reservation" class="hover:text-[#174A3A]">
          Reservations
        </RouterLink>
        <span class="mx-2">/</span>
        <span class="font-medium text-[#426451]">Reservation Details</span>
      </nav>

      <header class="flex items-start justify-between gap-4">
        <div>
          <p class="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#56806A]">Reservation management</p>
          <h1 class="mt-1 text-2xl font-semibold tracking-tight sm:text-[28px]">Reservation Details</h1>
          <p class="mt-1 text-sm text-[#6B7280]">Review the guest, stay, room, and payment information.</p>
        </div>
        <RouterLink
          to="/admin/reservation"
          class="inline-flex shrink-0 items-center gap-2 rounded-lg border border-[#DCE6DC] bg-white px-3.5 py-2.5 text-sm font-semibold hover:bg-[#F4F8F1]"
        >
          <ArrowLeft :size="16" />
          Back to Reservations
        </RouterLink>
      </header>

      <div v-if="loading" class="rounded-xl border border-[#E3EBE5] bg-white p-8 text-center text-sm text-[#6B7280]" aria-live="polite">
        Loading reservation details...
      </div>
      <div v-else-if="loadError" class="rounded-xl border border-[#FECACA] bg-white p-8 text-center text-sm text-[#991B1B]" role="alert">
        {{ loadError }}
      </div>
      <div
        v-else-if="!reservation"
        class="rounded-xl border border-dashed border-[#DCE6DC] bg-white px-5 py-14 text-center shadow-sm"
      >
        <ClipboardList :size="32" class="mx-auto text-[#9BAAA0]" />
        <h2 class="mt-3 text-base font-semibold">Reservation not found</h2>
        <p class="mt-1 text-sm text-[#6B7280]">
          It may have been removed or the link may be incorrect.
        </p>
        <RouterLink
          to="/admin/reservation"
          class="mt-4 inline-flex rounded-lg bg-[#174A3A] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#103F31]"
        >
          Return to reservations
        </RouterLink>
      </div>

      <template v-else>
        <section class="rounded-xl border border-[#E3EBE5] bg-white p-4 shadow-[0_4px_16px_rgba(24,59,48,0.035)] sm:p-6">
          <div class="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p class="text-[11px] font-semibold uppercase tracking-wider text-[#88948D]">
                Reservation Code
              </p>
              <p class="mt-1 font-mono text-xl font-semibold text-[#174A3A]">
                {{ reservation.reservationCode || `RES-${String(reservation.id).padStart(4, '0')}` }}
              </p>
            </div>
            <div class="flex flex-wrap items-center gap-3">
              <ReservationStatus :status="reservation.status" />
              <span v-if="reservation.createdAt" class="text-xs text-[#6B7280]">
                Created {{ formatDate(reservation.createdAt) }}
              </span>
            </div>
          </div>

          <div class="mt-5 flex w-full flex-wrap justify-end gap-2 border-t border-[#E7EEE7] pt-4">
            <RouterLink
              v-if="['Pending', 'Confirmed'].includes(reservation.status)"
              :to="`/admin/reservation/${reservation.id}/edit`"
              aria-label="Edit reservation"
              title="Edit reservation"
              class="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#174A3A] text-white hover:bg-[#103F31] focus:outline-none focus:ring-2 focus:ring-[#174A3A]/30 focus:ring-offset-2"
            >
              <Pencil :size="17" />
            </RouterLink>
            <button
              v-if="['Pending', 'Confirmed'].includes(reservation.status)"
              type="button"
              aria-label="Cancel reservation"
              title="Cancel reservation"
              :disabled="reservation.status === 'Cancelled'"
              class="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#FECACA] bg-white text-[#B42323] hover:bg-[#FEF2F2] focus:outline-none focus:ring-2 focus:ring-[#B42323]/20 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              @click="confirmationOpen = true"
            >
              <Ban :size="17" />
            </button>
            <button v-if="['Pending', 'Confirmed'].includes(reservation.status) && (reservation.depositDue ?? 0) > 0" type="button" aria-label="Record deposit payment" title="Record deposit payment" class="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#DCE6DC] bg-white text-[#174A3A] hover:bg-[#F4F8F1]" @click="paymentModal = 'deposit'"><CreditCard :size="17" /></button>
            <button v-if="reservation.status === 'Confirmed' && (reservation.depositDue ?? 0) <= 0 && (reservation.remainingAmount ?? 0) > 0" type="button" aria-label="Record remaining payment" title="Record remaining payment" class="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#DCE6DC] bg-white text-[#174A3A] hover:bg-[#F4F8F1]" @click="paymentModal = 'remaining'"><CreditCard :size="17" /></button>
            <button v-if="!reservation.payments?.length" type="button" aria-label="Delete reservation" title="Delete reservation" :disabled="actionBusy" class="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#FECACA] bg-white text-[#B42323] hover:bg-[#FEF2F2] disabled:opacity-50" @click="deleteConfirmationOpen = true"><Trash2 :size="17" /></button>
          </div>
          <p v-if="actionError" role="alert" class="mt-3 text-right text-sm text-[#991B1B]">{{ actionError }}</p>
        </section>

        <div class="grid gap-5 md:grid-cols-2">
          <section class="rounded-xl border border-[#E3EBE5] bg-white p-5 shadow-[0_4px_16px_rgba(24,59,48,0.035)]">
            <div class="flex items-center gap-2">
              <UserRound :size="18" class="text-[#24634B]" />
              <h2 class="font-semibold">Guest Information</h2>
            </div>
            <dl class="mt-4 space-y-3 text-sm">
              <div>
                <dt class="text-xs text-[#88948D]">Full name</dt>
                <dd class="mt-0.5 font-medium">{{ reservation.guestName }}</dd>
              </div>
              <div>
                <dt class="text-xs text-[#88948D]">Email</dt>
                <dd class="mt-0.5 break-all font-medium">{{ reservation.email }}</dd>
              </div>
              <div>
                <dt class="text-xs text-[#88948D]">Phone number</dt>
                <dd class="mt-0.5 font-medium">{{ reservation.phone }}</dd>
              </div>
            </dl>
          </section>

          <section class="rounded-xl border border-[#E3EBE5] bg-white p-5 shadow-[0_4px_16px_rgba(24,59,48,0.035)]">
            <div class="flex items-center gap-2">
              <CalendarDays :size="18" class="text-[#24634B]" />
              <h2 class="font-semibold">Stay Information</h2>
            </div>
            <dl class="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <div>
                <dt class="text-xs text-[#88948D]">Check-in</dt>
                <dd class="mt-0.5 font-medium">{{ formatDate(reservation.checkIn) }}</dd>
              </div>
              <div>
                <dt class="text-xs text-[#88948D]">Check-out</dt>
                <dd class="mt-0.5 font-medium">{{ formatDate(reservation.checkOut) }}</dd>
              </div>
              <div>
                <dt class="text-xs text-[#88948D]">Number of nights</dt>
                <dd class="mt-0.5 font-medium">{{ nights }}</dd>
              </div>
              <div>
                <dt class="text-xs text-[#88948D]">Adults / children</dt>
                <dd class="mt-0.5 font-medium">
                  {{ reservation.adults ?? 1 }} adults ·
                  {{ reservation.children ?? 0 }} children
                </dd>
              </div>
            </dl>
          </section>

          <section class="rounded-xl border border-[#E3EBE5] bg-white p-5 shadow-[0_4px_16px_rgba(24,59,48,0.035)]">
            <div class="flex items-center gap-2">
              <BedDouble :size="18" class="text-[#24634B]" />
              <h2 class="font-semibold">Room Information</h2>
            </div>
            <div class="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr] sm:items-center">
              <div class="overflow-hidden rounded-xl">
                <img
                  v-if="roomImageUrl"
                  :src="roomImageUrl"
                  :alt="`${reservation.roomType} room`"
                  class="aspect-[4/3] max-h-40 w-full rounded-xl object-cover"
                  @error="roomImageUrl = ''"
                />
                <div
                  v-else
                  role="img"
                  aria-label="No room image available"
                  class="flex aspect-[4/3] max-h-40 items-center justify-center gap-1.5 rounded-xl bg-[#EFF5F0] p-3 text-center text-xs font-medium leading-tight text-[#56806A]"
                >
                  <BedDouble :size="19" :stroke-width="1.7" class="shrink-0" />
                  <span>No room image available</span>
                </div>
              </div>
              <dl class="grid gap-3 text-sm">
                <div>
                  <dt class="text-xs text-[#88948D]">Room number</dt>
                  <dd class="mt-0.5 font-medium">{{ reservation.roomNumber }}</dd>
                </div>
                <div>
                  <dt class="text-xs text-[#88948D]">Room type</dt>
                  <dd class="mt-0.5 font-medium">{{ reservation.roomType }}</dd>
                </div>
              </dl>
            </div>
          </section>

          <section class="rounded-xl border border-[#E3EBE5] bg-white p-5 shadow-[0_4px_16px_rgba(24,59,48,0.035)]">
            <div class="flex items-center gap-2">
              <CreditCard :size="18" class="text-[#24634B]" />
              <h2 class="font-semibold">Payment Information</h2>
            </div>
            <dl class="mt-4 space-y-3 text-sm">
              <div class="flex justify-between gap-3">
                <dt class="text-[#6B7280]">Nightly rate</dt>
                <dd class="font-medium">{{ formatPrice(nightlyRate) }}</dd>
              </div>
              <div class="flex justify-between gap-3 border-t border-[#E7EEE7] pt-3">
                <dt class="text-[#6B7280]">Total price</dt>
                <dd class="font-semibold text-[#174A3A]">
                  {{ formatPrice(reservation.totalPrice) }}
                </dd>
              </div>
              <div class="flex justify-between gap-3"><dt class="text-[#6B7280]">Deposit amount</dt><dd class="font-medium">{{ formatPrice(reservation.depositAmount ?? 0) }}</dd></div>
              <div class="flex justify-between gap-3"><dt class="text-[#6B7280]">Deposit due</dt><dd class="font-medium">{{ formatPrice(reservation.depositDue ?? 0) }}</dd></div>
              <div class="flex justify-between gap-3"><dt class="text-[#6B7280]">Remaining amount</dt><dd class="font-medium">{{ formatPrice(reservation.remainingAmount ?? 0) }}</dd></div>
              <div class="flex justify-between gap-3 border-t border-[#E7EEE7] pt-3"><dt class="text-[#6B7280]">Payment status</dt><dd class="font-semibold">{{ reservation.paymentStatus || 'Unknown' }}</dd></div>
            </dl>
          </section>

          <section class="rounded-xl border border-[#E3EBE5] bg-white p-5 shadow-[0_4px_16px_rgba(24,59,48,0.035)] md:col-span-2">
            <h2 class="font-semibold">Special Requests</h2>
            <p class="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#6B7280]">
              {{ reservation.specialRequests?.trim() || 'No special requests' }}
            </p>
          </section>
        </div>

        <section class="rounded-xl border border-[#E3EBE5] bg-white p-5 shadow-[0_4px_16px_rgba(24,59,48,0.035)]">
          <div class="flex items-center justify-between"><h2 class="font-semibold">Payment History</h2><span class="text-xs text-[#6B7280]">{{ reservation.payments?.length ?? 0 }} records</span></div>
          <div v-if="!reservation.payments?.length" class="mt-4 rounded-lg bg-[#F8FAF7] p-4 text-sm text-[#6B7280]">No payment records yet.</div>
          <div v-else class="mt-4 overflow-x-auto"><table class="w-full min-w-[760px] text-left text-sm"><thead class="text-xs text-[#88948D]"><tr><th class="py-2">Type</th><th>Amount</th><th>Method</th><th>Reference</th><th>Date</th><th>Recorded by</th></tr></thead><tbody class="divide-y divide-[#EEF2EE]"><tr v-for="(payment, index) in reservation.payments" :key="`${payment.paidAt}-${index}`"><td class="py-3">{{ payment.type }}</td><td>{{ formatPrice(payment.amount) }}</td><td>{{ payment.method || '—' }}</td><td>{{ payment.transactionReference || '—' }}</td><td>{{ payment.paidAt ? new Date(payment.paidAt).toLocaleString() : '—' }}</td><td>{{ payment.adminName || '—' }}</td></tr></tbody></table></div>
        </section>
      </template>
    </div>

    <ReservationConfirmDialog
      :open="confirmationOpen"
      :busy="actionBusy"
      title="Cancel this reservation?"
      :message="`Cancel ${reservation?.reservationCode || `RES-${String(reservation?.id ?? '').padStart(4, '0')}`} for ${reservation?.guestName}? Deposit paid: ${formatPrice(depositPaid)}. The 30% deposit is non-refundable; payment history will be preserved.`"
      @cancel="confirmationOpen = false"
      @confirm="confirmCancellation"
    />
    <ReservationConfirmDialog :open="deleteConfirmationOpen" :busy="actionBusy" title="Delete this reservation?" message="This action cannot be undone. Reservations with payment records cannot be deleted." confirm-label="Delete reservation" cancel-label="Keep reservation" @cancel="deleteConfirmationOpen = false" @confirm="deleteReservation" />
    <Teleport to="body">
      <div v-if="paymentModal" class="fixed inset-0 z-50 flex items-center justify-center bg-[#0F3D2E]/50 p-4" role="dialog" aria-modal="true" aria-labelledby="payment-dialog-title">
        <form class="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-xl" @submit.prevent="recordPayment">
          <div><h2 id="payment-dialog-title" class="text-lg font-semibold">{{ paymentModal === 'deposit' ? 'Record Deposit Payment' : 'Record Remaining Payment' }}</h2><p class="mt-1 text-sm text-[#6B7280]">{{ reservation?.id ? `#RES-${String(reservation.id).padStart(4, '0')}` : '' }} · {{ formatPrice(paymentModal === 'deposit' ? (reservation?.depositDue ?? 0) : (reservation?.remainingAmount ?? 0)) }}</p></div>
          <label class="block text-sm font-medium">Payment method<select v-model="paymentMethod" class="mt-1 block w-full rounded-lg border border-[#DCE6DC] bg-white p-2.5"><option value="cash">Cash</option><option value="bank_transfer">Bank Transfer</option></select></label>
          <label class="block text-sm font-medium">Transaction reference <span class="font-normal text-[#6B7280]">(optional)</span><input v-model="transactionReference" maxlength="255" class="mt-1 block w-full rounded-lg border border-[#DCE6DC] p-2.5" /></label>
          <p v-if="actionError" role="alert" class="text-sm text-[#991B1B]">{{ actionError }}</p>
          <div class="flex justify-end gap-2"><button type="button" :disabled="actionBusy" class="rounded-lg border border-[#DCE6DC] px-4 py-2 text-sm" @click="paymentModal = null">Close</button><button type="submit" :disabled="actionBusy" class="rounded-lg bg-[#174A3A] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{{ actionBusy ? 'Saving...' : 'Confirm payment' }}</button></div>
        </form>
      </div>
    </Teleport>
    <ReservationToast :message="toast" @dismiss="toast = ''" />
  </section>
</template>
