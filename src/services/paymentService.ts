import api from './api';
import { ApiRequestError, asRecord, asText, toApiRequestError } from './apiError';
import type {
  PaymentApiResponse,
  PaymentMethod,
  RecordPaymentPayload,
} from '../types/payment';

const RESERVATIONS_ENDPOINT = '/operations/reservations';
const ALLOWED_METHODS: ReadonlySet<PaymentMethod> = new Set([
  'cash',
  'bank_transfer',
]);

function buildPaymentPayload(
  method: PaymentMethod,
  transactionReference?: string | null
): RecordPaymentPayload {
  if (!ALLOWED_METHODS.has(method)) {
    throw new ApiRequestError('Select Cash or Bank Transfer.', 422, {
      payment_method: ['Select Cash or Bank Transfer.'],
    });
  }

  const ref = transactionReference?.trim();
  const payload: RecordPaymentPayload = {
    payment_method: method,
  };
  if (ref) {
    payload.transaction_reference = ref;
  }
  return payload;
}

export interface PaymentActionResult {
  message: string;
  data?: unknown;
}

function parsePaymentResponse(
  responseData: unknown,
  fallbackMessage: string
): PaymentActionResult {
  const envelope = asRecord(responseData) as PaymentApiResponse;
  return {
    message: asText(envelope.message).trim() || fallbackMessage,
    data: envelope.data,
  };
}

export const paymentService = {
  /**
   * Records the 30% deposit payment.
   * Never sends a payment amount; backend automatically uses deposit_due.
   */
  async recordDeposit(
    reservationId: number,
    paymentMethod: PaymentMethod,
    transactionReference?: string | null
  ): Promise<PaymentActionResult> {
    try {
      const payload = buildPaymentPayload(paymentMethod, transactionReference);
      const response = await api.post<unknown>(
        `${RESERVATIONS_ENDPOINT}/${encodeURIComponent(String(reservationId))}/deposit-payment`,
        payload
      );
      return parsePaymentResponse(
        response.data,
        'Deposit payment recorded successfully.'
      );
    } catch (error) {
      throw toApiRequestError(error, 'payment');
    }
  },

  /**
   * Records the remaining 70% payment.
   * Never sends a payment amount; backend automatically uses remaining_amount.
   * Does NOT perform actual guest check-in or change room status.
   */
  async recordRemainingPayment(
    reservationId: number,
    paymentMethod: PaymentMethod,
    transactionReference?: string | null
  ): Promise<PaymentActionResult> {
    try {
      const payload = buildPaymentPayload(paymentMethod, transactionReference);
      const response = await api.post<unknown>(
        `${RESERVATIONS_ENDPOINT}/${encodeURIComponent(String(reservationId))}/check-in-payment`,
        payload
      );
      return parsePaymentResponse(
        response.data,
        'Remaining payment recorded successfully.'
      );
    } catch (error) {
      throw toApiRequestError(error, 'payment');
    }
  },
};
