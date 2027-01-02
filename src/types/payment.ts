export type PaymentMethod = 'cash' | 'bank_transfer';

export type PaymentStatus = 'unpaid' | 'partially_paid' | 'paid';

export interface PaymentApiRecord {
  id?: number;
  payment_type?: string;
  type?: string;
  amount?: number | string;
  payment_method?: PaymentMethod | string;
  method?: string;
  payment_date?: string | null;
  transaction_reference?: string | null;
  payment_status?: string | null;
  status?: string | null;
  paid_at?: string | null;
  created_at?: string | null;
  admin_name?: string | null;
  admin?: {
    id?: number;
    name?: string | null;
  } | null;
  recorded_by?: {
    id?: number;
    name?: string | null;
  } | string | null;
}

export interface ReservationPayment {
  id?: number;
  type: string;
  amount: number;
  method: string;
  transactionReference: string;
  paidAt: string;
  transactionStatus?: string;
  adminName: string;
}

export interface RecordPaymentPayload {
  payment_method: PaymentMethod;
  transaction_reference?: string | null;
}

export interface PaymentApiResponse<T = unknown> {
  message?: string;
  data?: T;
}
