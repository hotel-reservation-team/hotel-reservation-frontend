import type {
  PaymentApiRecord,
  PaymentMethod,
  PaymentStatus,
  ReservationPayment,
} from './payment';

export type { PaymentMethod, PaymentStatus, ReservationPayment };

export type ReservationStatus = 'pending' | 'confirmed' | 'cancelled' | 'checked_in' | 'checked_out';

export interface ReservationRoomApiRecord {
  id?: number;
  room_number?: string | number | null;
  number?: string | number | null;
  room_type?: {
    id?: number;
    name?: string | null;
    code?: string | null;
    base_nightly_rate?: number | string | null;
  } | null;
  roomType?: {
    id?: number;
    name?: string | null;
    code?: string | null;
    base_nightly_rate?: number | string | null;
  } | null;
}

export interface ReservationApiRecord {
  id: number;
  reservation_code?: string | null;
  room_id?: number | string | null;
  room?: ReservationRoomApiRecord | null;
  guest_name?: string | null;
  guest_email?: string | null;
  guest_phone?: string | null;
  check_in_date?: string | null;
  check_out_date?: string | null;
  checked_out_at?: string | null;
  adults?: number | string | null;
  children?: number | string | null;
  special_requests?: string | null;
  status?: ReservationStatus | string;
  payment_status?: PaymentStatus | string;
  total_price?: number | string | null;
  deposit_amount?: number | string | null;
  deposit_due?: number | string | null;
  remaining_amount?: number | string | null;
  payments?: PaymentApiRecord[];
  created_at?: string | null;
  updated_at?: string | null;
}

export interface CreateReservationPayload {
  room_id: number;
  guest_name: string;
  guest_email: string;
  guest_phone: string | null;
  check_in_date: string;
  check_out_date: string;
  adults: number;
  children: number;
  special_requests: string | null;
}

export interface UpdateReservationPayload {
  room_id?: number;
  guest_name?: string;
  guest_email?: string;
  guest_phone?: string | null;
  check_in_date?: string;
  check_out_date?: string;
  adults?: number;
  children?: number;
  special_requests?: string | null;
  status?: 'cancelled';
}

export interface ReservationFormValues {
  roomId: string;
  guestName: string;
  email: string;
  phone: string;
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  specialRequests: string;
}

export interface ReservationListParams {
  page?: number;
  per_page?: number;
  status?: ReservationStatus;
  payment_status?: PaymentStatus;
}

export interface ReservationPaginationMeta {
  currentPage: number;
  lastPage: number;
  perPage: number;
  total: number;
  from: number;
  to: number;
}

export interface ReservationPageResult {
  data: Reservation[];
  meta: ReservationPaginationMeta;
}

export interface Reservation {
  id: number;
  reservationCode: string;
  roomId: string;
  guestName: string;
  email: string;
  phone: string;
  roomNumber: string;
  roomType: string;
  roomTypeCode?: string;
  checkIn: string;
  checkOut: string;
  checkedOutAt?: string;
  totalPrice: number;
  status: ReservationStatus;
  rawStatus?: string;
  paymentStatus: PaymentStatus;
  rawPaymentStatus?: string;
  depositAmount: number;
  depositDue: number;
  remainingAmount: number;
  payments: ReservationPayment[];
  adults: number;
  children: number;
  nightlyRate?: number;
  specialRequests: string;
  createdAt: string;
}
