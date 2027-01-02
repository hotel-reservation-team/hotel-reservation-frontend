import axios from 'axios';

export type ValidationErrors = Record<string, string[]>;

type ApiRecord = Record<string, unknown>;

export function asRecord(value: unknown): ApiRecord {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as ApiRecord)
    : {};
}

export function asText(value: unknown, fallback = ''): string {
  return typeof value === 'string' || typeof value === 'number'
    ? String(value)
    : fallback;
}

export class ApiRequestError extends Error {
  constructor(
    message: string,
    readonly status?: number,
    readonly validationErrors: ValidationErrors = {}
  ) {
    super(message);
    this.name = 'ApiRequestError';
  }
}

export function toApiRequestError(
  error: unknown,
  context: 'reservation' | 'payment' | 'staff' = 'reservation'
): ApiRequestError {
  if (error instanceof ApiRequestError) return error;

  if (!axios.isAxiosError<unknown>(error)) {
    return new ApiRequestError(
      error instanceof Error
        ? error.message
        : `Failed to complete ${context} request.`
    );
  }

  const status = error.response?.status;
  const body = asRecord(error.response?.data);
  const serverMessage = asText(body.message).trim();
  const rawErrors = asRecord(body.errors);
  const validationErrors: ValidationErrors = {};

  for (const [field, messages] of Object.entries(rawErrors)) {
    const list = Array.isArray(messages) ? messages : [messages];
    const normalized = list.map((item) => asText(item).trim()).filter(Boolean);
    if (normalized.length) {
      validationErrors[field] = normalized;
    }
  }

  const fallbackByStatus: Record<number, string> = {
    401: 'Your session has expired or you are unauthorized. Please sign in again.',
    403:
      context === 'payment'
        ? 'Access forbidden. You do not have permission to record payments or your account is inactive.'
        : context === 'staff'
          ? 'Access forbidden. You do not have permission to manage staff accounts or your account is inactive.'
          : 'Access forbidden. You do not have permission to access reservations or your account is inactive.',
    404:
      context === 'payment'
        ? 'The requested reservation was not found.'
        : context === 'staff'
          ? 'The requested staff account was not found.'
          : 'The requested reservation was not found.',
    422:
      context === 'payment'
        ? 'This payment could not be processed. Please check the payment details and reservation eligibility.'
        : context === 'staff'
          ? 'The staff request could not be completed. Please check the details and try again.'
          : 'Please review the highlighted fields and try again.',
    500: 'Internal server error. Please try again later.',
  };

  const fallback =
    status === undefined
      ? `Unable to connect to the ${context} service. Please check your connection and try again.`
      : fallbackByStatus[status] ||
        `${context === 'payment' ? 'Payment' : context === 'staff' ? 'Staff' : 'Reservation'} request failed (${status}).`;

  const message =
    status === 401 || status === 403 || status === 500
      ? serverMessage || fallback
      : serverMessage || fallback;

  return new ApiRequestError(message, status, validationErrors);
}
