import api from './api';
import { ApiRequestError, asRecord, asText, toApiRequestError } from './apiError';
import type {
  CreateReservationPayload,
  PaymentStatus,
  Reservation,
  ReservationFormValues,
  ReservationListParams,
  ReservationPageResult,
  ReservationPaginationMeta,
  ReservationPayment,
  ReservationStatus,
  UpdateReservationPayload,
} from '../types/reservation';

const RESERVATIONS_ENDPOINT = '/operations/reservations';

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
const ALLOWED_RESERVATION_STATUSES: ReadonlySet<string> = new Set([
  'pending',
  'confirmed',
  'cancelled',
  'checked_in',
  'checked_out',
]);

const ALLOWED_PAYMENT_STATUSES: ReadonlySet<string> = new Set([
  'unpaid',
  'partially_paid',
  'paid',
]);

function asNumber(value: unknown, fallback = 0): number {
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function asOptionalNumber(value: unknown): number | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function normalizeDateOnly(value: unknown): string {
  const raw = asText(value).trim();
  const match = /^(\d{4}-\d{2}-\d{2})/.exec(raw);
  return match ? match[1] : raw;
}

function unwrapReservationRecord(value: unknown): unknown {
  const envelope = asRecord(value);
  const payload = envelope.data;
  if (payload === undefined) return value;
  const nested = asRecord(payload);
  if (nested.reservation !== undefined) return nested.reservation;
  if (nested.data !== undefined && !Array.isArray(nested.data)) return nested.data;
  return payload;
}

function normalizePayment(entry: unknown): ReservationPayment {
  const payment = asRecord(entry);
  const adminObj = asRecord(payment.admin);
  const recordedByObj =
    payment.recorded_by !== null && typeof payment.recorded_by === 'object'
      ? asRecord(payment.recorded_by)
      : {};
  const recordedByText =
    typeof payment.recorded_by === 'string' ? payment.recorded_by : '';

  return {
    id: asOptionalNumber(payment.id),
    type: asText(payment.payment_type ?? payment.type, 'Payment'),
    amount: asNumber(payment.amount),
    method: asText(payment.payment_method ?? payment.method),
    transactionReference: asText(payment.transaction_reference),
    paidAt: asText(payment.payment_date ?? payment.paid_at ?? payment.created_at),
    transactionStatus: asText(payment.payment_status ?? payment.status),
    adminName: asText(
      adminObj.name ?? recordedByObj.name ?? payment.admin_name ?? recordedByText
    ),
  };
}

export function normalizeReservation(value: unknown): Reservation {
  const item = asRecord(value);
  if (item.id === undefined || item.id === null) {
    throw new ApiRequestError(
      'The reservation response did not contain a valid reservation record.'
    );
  }

  const room = asRecord(item.room);
  const roomType = asRecord(room.room_type ?? room.roomType);
  const rawStatus = asText(item.status).trim().toLowerCase();
  const rawPaymentStatus = asText(item.payment_status, 'unpaid')
    .trim()
    .toLowerCase();

  const status = (
    ALLOWED_RESERVATION_STATUSES.has(rawStatus) ? rawStatus : 'pending'
  ) as ReservationStatus;

  const paymentStatus = (
    ALLOWED_PAYMENT_STATUSES.has(rawPaymentStatus) ? rawPaymentStatus : 'unpaid'
  ) as PaymentStatus;

  const rawPayments = Array.isArray(item.payments) ? item.payments : [];
  const roomTypeRate = asOptionalNumber(roomType.base_nightly_rate);

  return {
    id: asNumber(item.id),
    reservationCode: asText(item.reservation_code).trim(),
    roomId: asText(item.room_id ?? room.id),
    guestName: asText(item.guest_name, 'Unknown guest'),
    email: asText(item.guest_email),
    phone: asText(item.guest_phone),
    roomNumber: asText(
      room.room_number ?? room.number,
      asText(item.room_id, '—')
    ),
    roomType: asText(roomType.name, 'Room type unavailable'),
    roomTypeCode: asText(roomType.code) || undefined,
    checkIn: normalizeDateOnly(item.check_in_date),
    checkOut: normalizeDateOnly(item.check_out_date),
    checkedOutAt: asText(item.checked_out_at),
    totalPrice: asNumber(item.total_price),
    status,
    rawStatus: ALLOWED_RESERVATION_STATUSES.has(rawStatus)
      ? undefined
      : rawStatus || undefined,
    paymentStatus,
    rawPaymentStatus: ALLOWED_PAYMENT_STATUSES.has(rawPaymentStatus)
      ? undefined
      : rawPaymentStatus || undefined,
    depositAmount: asNumber(item.deposit_amount),
    depositDue: asNumber(item.deposit_due),
    remainingAmount: asNumber(item.remaining_amount),
    payments: rawPayments.map(normalizePayment),
    adults: asNumber(item.adults, 1),
    children: asNumber(item.children, 0),
    nightlyRate: roomTypeRate,
    specialRequests: asText(item.special_requests),
    createdAt: asText(item.created_at),
  };
}

function normalizePage(value: unknown): ReservationPageResult {
  const envelope = asRecord(value);
  const dataField = envelope.data;

  let records: unknown[] = [];
  let metaSource: Record<string, unknown> = {};

  if (Array.isArray(dataField)) {
    records = dataField;
    metaSource = Object.keys(asRecord(envelope.meta)).length
      ? asRecord(envelope.meta)
      : envelope;
  } else {
    const paginated = asRecord(dataField);
    if (Array.isArray(paginated.data)) {
      records = paginated.data;
      metaSource = paginated;
    } else if (Array.isArray(value)) {
      records = value;
    } else {
      throw new ApiRequestError(
        'The reservations response did not contain a reservation list.'
      );
    }
  }

  const normalized = records.map(normalizeReservation);
  const perPage = Math.max(1, asNumber(metaSource.per_page, normalized.length || 10));
  const total = asNumber(metaSource.total, normalized.length);
  const currentPage = Math.max(1, asNumber(metaSource.current_page, 1));
  const lastPage = Math.max(
    1,
    asNumber(metaSource.last_page, Math.ceil(total / perPage) || 1)
  );
  const from =
    normalized.length === 0
      ? 0
      : asNumber(metaSource.from, (currentPage - 1) * perPage + 1);
  const to =
    normalized.length === 0
      ? 0
      : asNumber(metaSource.to, from + normalized.length - 1);

  const meta: ReservationPaginationMeta = {
    currentPage,
    lastPage,
    perPage,
    total,
    from,
    to,
  };

  return { data: normalized, meta };
}

function toCreatePayload(input: ReservationFormValues): CreateReservationPayload {
  const roomId = Number(input.roomId);
  if (!Number.isSafeInteger(roomId) || roomId <= 0) {
    throw new ApiRequestError('Choose a valid room before saving the reservation.', 422, {
      room_id: ['Choose a valid room before saving the reservation.'],
    });
  }

  const adults = Number.isInteger(Number(input.adults)) ? Number(input.adults) : 1;
  const rawChildren = Number(input.children);
  const children = Number.isFinite(rawChildren) && rawChildren >= 0
    ? Math.trunc(rawChildren)
    : 0;

  return {
    room_id: roomId,
    guest_name: input.guestName.trim(),
    guest_email: input.email.trim(),
    guest_phone: input.phone.trim() || null,
    check_in_date: input.checkIn.trim(),
    check_out_date: input.checkOut.trim(),
    adults,
    children,
    special_requests: input.specialRequests.trim() || null,
  };
}

function toUpdateDiffPayload(
  input: ReservationFormValues,
  original: Reservation
): UpdateReservationPayload {
  const next = toCreatePayload(input);
  const originalRoomId = Number(original.roomId);
  const originalPhone = original.phone.trim() || null;
  const originalRequests = original.specialRequests.trim() || null;

  const diff: UpdateReservationPayload = {};

  if (next.room_id !== originalRoomId) diff.room_id = next.room_id;
  if (next.guest_name !== original.guestName.trim()) diff.guest_name = next.guest_name;
  if (next.guest_email !== original.email.trim()) diff.guest_email = next.guest_email;
  if (next.guest_phone !== originalPhone) diff.guest_phone = next.guest_phone;
  if (next.check_in_date !== original.checkIn) diff.check_in_date = next.check_in_date;
  if (next.check_out_date !== original.checkOut) diff.check_out_date = next.check_out_date;
  if (next.adults !== original.adults) diff.adults = next.adults;
  if (next.children !== original.children) diff.children = next.children;
  if (next.special_requests !== originalRequests) {
    diff.special_requests = next.special_requests;
  }

  return diff;
}

export const reservationService = {
  async list(params: ReservationListParams = {}): Promise<ReservationPageResult> {
    try {
      const query: Record<string, string | number> = {};
      if (params.page !== undefined) query.page = params.page;
      if (params.per_page !== undefined) query.per_page = params.per_page;
      if (params.status) query.status = params.status;
      if (params.payment_status) query.payment_status = params.payment_status;

      const response = await api.get<unknown>(RESERVATIONS_ENDPOINT, {
        params: query,
      });
      return normalizePage(response.data);
    } catch (error) {
      throw toApiRequestError(error, 'reservation');
    }
  },

  async lookupByCode(code: string): Promise<Reservation> {
    const trimmed = code.trim();
    if (!trimmed) {
      throw new ApiRequestError('Enter a reservation code to search.', 422);
    }
    try {
      const response = await api.get<unknown>(
        `${RESERVATIONS_ENDPOINT}/lookup/${encodeURIComponent(trimmed)}`
      );
      const record = unwrapReservationRecord(response.data);
      if (Array.isArray(record)) {
        if (!record.length) {
          throw new ApiRequestError(
            `No reservation found for code "${trimmed}".`,
            404
          );
        }
        return normalizeReservation(record[0]);
      }
      return normalizeReservation(record);
    } catch (error) {
      throw toApiRequestError(error, 'reservation');
    }
  },

  async getById(id: string | number | string[] | undefined): Promise<Reservation> {
    const rawId = Array.isArray(id) ? id[0] : id;
    const normalizedId = rawId !== undefined ? String(rawId).trim() : '';
    if (!normalizedId) {
      throw new ApiRequestError('A valid reservation ID is required.', 400);
    }
    try {
      const response = await api.get<unknown>(
        `${RESERVATIONS_ENDPOINT}/${encodeURIComponent(normalizedId)}`
      );
      return normalizeReservation(unwrapReservationRecord(response.data));
    } catch (error) {
      throw toApiRequestError(error, 'reservation');
    }
  },

    async checkIn(
    reservationCode: string,
    identityVerified: boolean
  ): Promise<CheckInResult> {
    const code = reservationCode.trim();
    if (!code) throw new ApiRequestError('A reservation code is required to check in.', 422);
    try {
      const response = await api.post<unknown>(CHECK_IN_ENDPOINT(code), {
        identity_verified: identityVerified,
      });
      const payload = asRecord(asRecord(response.data).data);
      const reservation = asRecord(payload.reservation);
      const room = asRecord(payload.room);
      return {
        reservationStatus: asText(reservation.status),
        roomStatus: asText(room.status),
        checkedInAt: asText(payload.checked_in_at ?? reservation.checked_in_at),
      };
    } catch (error) {
      throw toApiRequestError(error, 'reservation');
    }
  },

  async checkOut(reservationCode: string): Promise<void> {
    const code = reservationCode.trim();
    if (!code) {
      throw new ApiRequestError('A reservation code is required to check out.', 422);
    }
    try {
      await api.post(
        `/operations/reservations/${encodeURIComponent(code)}/check-out`
      );
    } catch (error) {
      throw toApiRequestError(error, 'reservation');
    }
  },

  async create(input: ReservationFormValues): Promise<Reservation> {
    try {
      const payload = toCreatePayload(input);
      const response = await api.post<unknown>(RESERVATIONS_ENDPOINT, payload);
      return normalizeReservation(unwrapReservationRecord(response.data));
    } catch (error) {
      throw toApiRequestError(error, 'reservation');
    }
  },

  async update(
    id: number,
    input: ReservationFormValues,
    original: Reservation
  ): Promise<{ reservation: Reservation; changed: boolean }> {
    try {
      const payload = toUpdateDiffPayload(input, original);
      if (Object.keys(payload).length === 0) {
        return { reservation: original, changed: false };
      }
      const response = await api.patch<unknown>(
        `${RESERVATIONS_ENDPOINT}/${encodeURIComponent(String(id))}`,
        payload
      );
      return {
        reservation: normalizeReservation(unwrapReservationRecord(response.data)),
        changed: true,
      };
    } catch (error) {
      throw toApiRequestError(error, 'reservation');
    }
  },

  async cancel(id: number): Promise<Reservation> {
    try {
      const payload: UpdateReservationPayload = { status: 'cancelled' };
      const response = await api.patch<unknown>(
        `${RESERVATIONS_ENDPOINT}/${encodeURIComponent(String(id))}`,
        payload
      );
      return normalizeReservation(unwrapReservationRecord(response.data));
    } catch (error) {
      throw toApiRequestError(error, 'reservation');
    }
  },
};
