import api from './api';

export interface PaymentSummary {
  total_deposit: number;
}

interface PaymentSummaryResponse {
  success: boolean;
  data: PaymentSummary;
}

/** Fetches the backend's successful deposit total; no reservation-price math is used. */
export async function getPaymentSummary(): Promise<PaymentSummary> {
  const response = await api.get<PaymentSummaryResponse>('/operations/payments/summary');
  if (!response.data?.success || !response.data.data) {
    throw new Error('The payment summary response was not successful.');
  }
  return response.data.data;
}
