import axios from 'axios';
import api from './api';
import type { Reservation, ReservationPayment } from '../types/reservation';
import type { ReservationInput } from '../composables/useReservations';

type ApiRecord = Record<string, unknown>;

export interface CheckInResult {
  reservationStatus: string;
  roomStatus: string;
  checkedInAt: string;
}

// The check-in API has separate documentation from the operations API. Keep
// this route in one place until the backend confirms whether it will change.
const CHECK_IN_ENDPOINT = (reservationCode: string): string =>
  `/admin/reservations/${encodeURIComponent(reservationCode)}/check-in`;

interface ReservationPage {
  data: unknown[];
  last_page?: number;
  total?: number;
  per_page?: number;
}

function asRecord(value: unknown): ApiRecord {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value as ApiRecord
    : {};
}

function text(value: unknown, fallback = ''): string {
  return typeof value === 'string' || typeof value === 'number' ? String(value) : fallback;
}

function number(value: unknown, fallback = 0): number {
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function reservationRecord(value: unknown): unknown {
  const envelope = asRecord(value);
  const payload = envelope.data;
  if (payload === undefined) return value;
  const nestedPayload = asRecord(payload).data;
  return nestedPayload ?? payload;
}

function toApiPayload(input: ReservationInput, includeStatus = false): ApiRecord {
  const roomId = Number(input.roomId);
  if (!Number.isSafeInteger(roomId) || roomId <= 0) {
    throw new Error('Choose a valid room before saving the reservation.');
  }
  return {
    room_id: roomId,
    guest_name: input.guestName,
    guest_email: input.email,
    guest_phone: input.phone || null,
    check_in_date: input.checkIn,
    check_out_date: input.checkOut,
    adults: input.adults ?? 1,
    children: input.children ?? 0,
    special_requests: input.specialRequests || null,
    ...(includeStatus && input.status !== 'Cancelled'
      ? { status: input.status.toLowerCase() }
      : {}),
  };
}

function normalizeReservation(value: unknown): Reservation {
  const item = asRecord(value);
  if (item.id === undefined || item.id === null) {
    throw new Error('The reservation response did not contain a reservation record.');
  }
  const room = asRecord(item.room);
  const roomType = asRecord(room.room_type ?? room.roomType);
  const rawStatus = text(item.status).toLowerCase();
  const statusMap: Record<string, Reservation['status']> = {
    confirmed: 'Confirmed', pending: 'Pending', cancelled: 'Cancelled',
    checked_in: 'Checked In', checked_out: 'Checked Out',
  };

  if (!statusMap[rawStatus]) {
    throw new Error(`Reservation ${text(item.id, 'record')} has an unsupported status.`);
  }

  const rawPayments = Array.isArray(item.payments) ? item.payments : [];
  const payments: ReservationPayment[] = rawPayments.map((entry) => {
    const payment = asRecord(entry);
    const admin = asRecord(payment.admin ?? payment.recorded_by);
    return {
      type: text(payment.payment_type ?? payment.type, 'Payment'),
      amount: number(payment.amount),
      method: text(payment.payment_method ?? payment.method),
      transactionReference: text(payment.transaction_reference),
      paidAt: text(payment.paid_at ?? payment.created_at),
      adminName: text(admin.name ?? payment.admin_name),
    };
  });
  return {
    id: number(item.id),
    reservationCode: text(item.reservation_code, `RES-${String(item.id).padStart(4, '0')}`),
    roomId: text(item.room_id ?? room.id),
    guestName: text(item.guest_name, 'Unknown guest'),
    email: text(item.guest_email),
    phone: text(item.guest_phone),
    roomNumber: text(room.room_number ?? room.number, text(item.room_id, '—')),
    roomType: text(roomType.name, 'Room type unavailable'),
    checkIn: text(item.check_in_date),
    checkOut: text(item.check_out_date),
    totalPrice: number(item.total_price),
    status: statusMap[rawStatus],
    paymentStatus: text(item.payment_status, 'unpaid').replaceAll('_', ' ').replace(/^./, (letter) => letter.toUpperCase()),
    depositAmount: item.deposit_amount === undefined || item.deposit_amount === null ? undefined : number(item.deposit_amount),
    depositDue: item.deposit_due === undefined || item.deposit_due === null ? undefined : number(item.deposit_due),
    remainingAmount: item.remaining_amount === undefined || item.remaining_amount === null ? undefined : number(item.remaining_amount),
    payments,
    adults: number(item.adults, 1),
    children: number(item.children),
    nightlyRate: number(roomType.base_nightly_rate),
    specialRequests: text(item.special_requests),
    createdAt: text(item.created_at),
  };
}

function getPage(value: unknown): ReservationPage {
  const envelope = asRecord(value);
  const payload = asRecord(envelope.data);
  if (!Array.isArray(payload.data)) {
    throw new Error('The reservations response did not contain a reservation list.');
  }
  return {
    data: payload.data,
    last_page: number(
      payload.last_page,
      Math.max(1, Math.ceil(number(payload.total, payload.data.length) / number(payload.per_page, 10)))
    ),
  };
}

function reservationRequestError(error: unknown): Error {
  if (!axios.isAxiosError<unknown>(error)) {
    return error instanceof Error ? error : new Error('Failed to load reservations.');
  }

  const status = error.response?.status;
  const body = asRecord(error.response?.data);
  const serverMessage = text(body.message).trim();
  const validationDetails = Object.entries(asRecord(body.errors))
    .flatMap(([field, messages]) =>
      (Array.isArray(messages) ? messages : [messages])
        .map((message) => text(message).trim())
        .filter(Boolean)
        .map((message) => `${field}: ${message}`)
    )
    .join(' ');
  const messages: Record<number, string> = {
    401: 'Your session has expired. Please sign in again.',
    403: 'You do not have permission to view reservations.',
    404: 'The requested reservation was not found.',
    422: 'The reservation could not be checked in. Review its status and payment requirements.',
    500: 'The server could not load reservations. Please try again later.',
  };
  const baseMessage = status === undefined
    ? 'Unable to connect to the reservation service. Please try again.'
    : messages[status] || `Reservation request failed (${status}).`;
  const message = messages[status ?? -1] || serverMessage || baseMessage;
  return new Error([message, validationDetails].filter(Boolean).join(' '));
}

export const reservationService = {
  async create(input: ReservationInput): Promise<Reservation> {
    try {
      const response = await api.post<unknown>(
        '/admin/reservations',
        toApiPayload(input)
      );
      return normalizeReservation(reservationRecord(response.data));
    } catch (error) {
      throw reservationRequestError(error);
    }
  },

  async getById(id: string | string[] | undefined): Promise<Reservation> {
    if (typeof id !== 'string' || !id.trim()) {
      throw new Error('A valid reservation ID is required.');
    }
    try {
      const response = await api.get<unknown>(
        `/admin/reservations/${encodeURIComponent(id)}`
      );
      return normalizeReservation(reservationRecord(response.data));
    } catch (error) {
      throw reservationRequestError(error);
    }
  },

  async lookupByCode(code: string): Promise<Reservation> {
    const reservationCode = code.trim();
    if (!reservationCode) throw new Error('Enter a reservation code to search.');
    try {
      const response = await api.get<unknown>(
        `/operations/reservations/lookup/${encodeURIComponent(reservationCode)}`
      );
      return normalizeReservation(reservationRecord(response.data));
    } catch (error) {
      throw reservationRequestError(error);
    }
  },

  async checkIn(reservationCode: string, identityVerified: boolean): Promise<CheckInResult> {
    const code = reservationCode.trim();
    if (!code) throw new Error('A reservation code is required to check in.');
    try {
      const response = await api.post<unknown>(CHECK_IN_ENDPOINT(code), {
        identity_verified: identityVerified,
      });
      const payload = asRecord(asRecord(response.data).data);
      const reservation = asRecord(payload.reservation);
      const room = asRecord(payload.room);
      return {
        reservationStatus: text(reservation.status),
        roomStatus: text(room.status),
        checkedInAt: text(payload.checked_in_at),
      };
    } catch (error) {
      throw reservationRequestError(error);
    }
  },

  async update(id: number, input: ReservationInput, original?: Reservation): Promise<Reservation> {
    try {
      const completePayload = toApiPayload(input);
      const payload = original
        ? Object.fromEntries(Object.entries(completePayload).filter(([key, value]) => {
            const originalValues: Record<string, unknown> = {
              room_id: Number(original.roomId), guest_name: original.guestName,
              guest_email: original.email, guest_phone: original.phone || null,
              check_in_date: original.checkIn, check_out_date: original.checkOut,
              adults: original.adults ?? 1, children: original.children ?? 0,
              special_requests: original.specialRequests || null,
            };
            if (key === 'status') return false;
            return value !== originalValues[key];
          }))
        : completePayload;
      if (!Object.keys(payload).length) return original!;
      const response = await api.patch<unknown>(
        `/admin/reservations/${encodeURIComponent(String(id))}`,
        payload
      );
      return normalizeReservation(reservationRecord(response.data));
    } catch (error) {
      throw reservationRequestError(error);
    }
  },

  async cancel(id: number): Promise<Reservation> {
    try {
      const response = await api.patch<unknown>(`/admin/reservations/${id}`, { status: 'cancelled' });
      return normalizeReservation(reservationRecord(response.data));
    } catch (error) { throw reservationRequestError(error); }
  },

  async delete(id: number): Promise<void> {
    try { await api.delete(`/admin/reservations/${id}`); }
    catch (error) { throw reservationRequestError(error); }
  },

  async recordDeposit(id: number, paymentMethod: 'cash' | 'bank_transfer', transactionReference?: string): Promise<void> {
    try {
      await api.post(`/admin/reservations/${id}/deposit-payment`, {
        payment_method: paymentMethod,
        transaction_reference: transactionReference?.trim() || null,
      });
    } catch (error) { throw reservationRequestError(error); }
  },

  async recordRemainingPayment(id: number, paymentMethod: 'cash' | 'bank_transfer', transactionReference?: string): Promise<void> {
    try {
      await api.post(`/admin/reservations/${id}/check-in-payment`, {
        payment_method: paymentMethod,
        transaction_reference: transactionReference?.trim() || null,
      });
    } catch (error) { throw reservationRequestError(error); }
  },

  async getAll(): Promise<Reservation[]> {
    try {
      const firstResponse = await api.get<unknown>('/admin/reservations?page=1');
      const firstPage = getPage(firstResponse.data);
      const pages = await Promise.all(
        Array.from({ length: Math.max(0, firstPage.last_page - 1) }, (_, index) =>
          api.get<unknown>(`/admin/reservations?page=${index + 2}`)
        )
      );
      return [firstPage, ...pages.map((response) => getPage(response.data))]
        .flatMap((page) => page.data.map(normalizeReservation));
    } catch (error) {
      throw reservationRequestError(error);
    }
  },
};
