import { defineStore } from 'pinia';
import { ref } from 'vue';
import { reservationService } from '../services/reservationService';
import { paymentService } from '../services/paymentService';
import { ApiRequestError } from '../services/apiError';
import type { PaymentMethod } from '../types/payment';
import type {
  Reservation,
  ReservationFormValues,
  ReservationListParams,
  ReservationPaginationMeta,
} from '../types/reservation';

export type ToastVariant = 'success' | 'error' | 'info';

export interface FlashToast {
  message: string;
  variant: ToastVariant;
}

const DEFAULT_PAGINATION: ReservationPaginationMeta = {
  currentPage: 1,
  lastPage: 1,
  perPage: 10,
  total: 0,
  from: 0,
  to: 0,
};

export const useReservationStore = defineStore('reservation', () => {
  const reservations = ref<Reservation[]>([]);
  const pagination = ref<ReservationPaginationMeta>({ ...DEFAULT_PAGINATION });
  const currentReservation = ref<Reservation | null>(null);

  const lookupActive = ref(false);
  const lookupQuery = ref('');

  const loadingList = ref(false);
  const loadingDetail = ref(false);
  const submitting = ref(false);
  const paymentSubmitting = ref(false);

  const listError = ref('');
  const detailError = ref('');
  const flashToast = ref<FlashToast | null>(null);

  function setFlashToast(message: string, variant: ToastVariant = 'success'): void {
    flashToast.value = { message, variant };
  }

  function consumeFlashToast(): FlashToast | null {
    const toast = flashToast.value;
    flashToast.value = null;
    return toast;
  }

  function syncReservationInList(updated: Reservation): void {
    const index = reservations.value.findIndex((item) => item.id === updated.id);
    if (index >= 0) {
      reservations.value[index] = updated;
    }
    if (currentReservation.value?.id === updated.id) {
      currentReservation.value = updated;
    }
  }

  async function fetchReservations(params: ReservationListParams = {}): Promise<void> {
    loadingList.value = true;
    listError.value = '';
    lookupActive.value = false;
    lookupQuery.value = '';
    try {
      const page = await reservationService.list(params);
      reservations.value = page.data;
      pagination.value = page.meta;
    } catch (error) {
      listError.value =
        error instanceof Error ? error.message : 'Failed to load reservations.';
      reservations.value = [];
      pagination.value = { ...DEFAULT_PAGINATION, perPage: params.per_page ?? 10 };
    } finally {
      loadingList.value = false;
    }
  }

  async function lookupByCode(code: string): Promise<void> {
    if (loadingList.value) return;

    const trimmed = code.trim();
    if (!trimmed) {
      lookupActive.value = false;
      lookupQuery.value = '';
      await fetchReservations({ page: 1, per_page: pagination.value.perPage });
      return;
    }

    loadingList.value = true;
    listError.value = '';
    lookupActive.value = true;
    lookupQuery.value = trimmed;
    try {
      const found = await reservationService.lookupByCode(trimmed);
      reservations.value = [found];
      pagination.value = {
        currentPage: 1,
        lastPage: 1,
        perPage: pagination.value.perPage,
        total: 1,
        from: 1,
        to: 1,
      };
    } catch (error) {
      if (error instanceof ApiRequestError && error.status === 404) {
        reservations.value = [];
        pagination.value = {
          currentPage: 1,
          lastPage: 1,
          perPage: pagination.value.perPage,
          total: 0,
          from: 0,
          to: 0,
        };
      } else {
        reservations.value = [];
        listError.value =
          error instanceof Error
            ? error.message
            : 'Could not look up that reservation code.';
      }
    } finally {
      loadingList.value = false;
    }
  }

  async function fetchReservationById(
    id: string | number | string[] | undefined
  ): Promise<Reservation | null> {
    loadingDetail.value = true;
    detailError.value = '';
    try {
      const record = await reservationService.getById(id);
      currentReservation.value = record;
      syncReservationInList(record);
      return record;
    } catch (error) {
      detailError.value =
        error instanceof Error ? error.message : 'Could not load this reservation.';
      currentReservation.value = null;
      return null;
    } finally {
      loadingDetail.value = false;
    }
  }

  async function createReservation(input: ReservationFormValues): Promise<Reservation> {
    if (submitting.value) {
      throw new ApiRequestError('Submission already in progress.');
    }
    submitting.value = true;
    try {
      const created = await reservationService.create(input);
      currentReservation.value = created;
      return created;
    } finally {
      submitting.value = false;
    }
  }

  async function updateReservation(
    id: number,
    input: ReservationFormValues,
    original: Reservation
  ): Promise<{ reservation: Reservation; changed: boolean }> {
    if (submitting.value) {
      throw new ApiRequestError('Submission already in progress.');
    }
    submitting.value = true;
    try {
      const result = await reservationService.update(id, input, original);
      syncReservationInList(result.reservation);
      return result;
    } finally {
      submitting.value = false;
    }
  }

  async function cancelReservation(id: number): Promise<Reservation> {
    submitting.value = true;
    try {
      const updated = await reservationService.cancel(id);
      syncReservationInList(updated);
      return updated;
    } finally {
      submitting.value = false;
    }
  }

  async function recordDepositPayment(
    reservationId: number,
    paymentMethod: PaymentMethod,
    transactionReference?: string | null
  ): Promise<{ message: string; reservation: Reservation | null }> {
    if (paymentSubmitting.value) {
      throw new ApiRequestError('A payment submission is already in progress.');
    }
    paymentSubmitting.value = true;
    try {
      const result = await paymentService.recordDeposit(
        reservationId,
        paymentMethod,
        transactionReference
      );
      const refreshed = await fetchReservationById(reservationId);
      return { message: result.message, reservation: refreshed };
    } finally {
      paymentSubmitting.value = false;
    }
  }

  async function recordRemainingPayment(
    reservationId: number,
    paymentMethod: PaymentMethod,
    transactionReference?: string | null
  ): Promise<{ message: string; reservation: Reservation | null }> {
    if (paymentSubmitting.value) {
      throw new ApiRequestError('A payment submission is already in progress.');
    }
    paymentSubmitting.value = true;
    try {
      const result = await paymentService.recordRemainingPayment(
        reservationId,
        paymentMethod,
        transactionReference
      );
      const refreshed = await fetchReservationById(reservationId);
      return { message: result.message, reservation: refreshed };
    } finally {
      paymentSubmitting.value = false;
    }
  }

  return {
    reservations,
    pagination,
    currentReservation,
    lookupActive,
    lookupQuery,
    loadingList,
    loadingDetail,
    submitting,
    paymentSubmitting,
    listError,
    detailError,
    flashToast,
    setFlashToast,
    consumeFlashToast,
    fetchReservations,
    lookupByCode,
    fetchReservationById,
    createReservation,
    updateReservation,
    cancelReservation,
    recordDepositPayment,
    recordRemainingPayment,
  };
});
