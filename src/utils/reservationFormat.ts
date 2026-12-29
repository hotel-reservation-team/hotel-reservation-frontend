import type { PaymentMethod, PaymentStatus } from '../types/payment';
import type { ReservationStatus } from '../types/reservation';

const RESERVATION_STATUS_LABELS: Record<ReservationStatus, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  cancelled: 'Cancelled',
};

const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  unpaid: 'Unpaid',
  partially_paid: 'Partially Paid',
  paid: 'Paid',
};

const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cash: 'Cash',
  bank_transfer: 'Bank Transfer',
};

function titleize(value: string): string {
  return value
    .replaceAll('_', ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function formatReservationStatus(status: string | undefined): string {
  if (!status) return 'Unknown';
  const key = status.toLowerCase() as ReservationStatus;
  return RESERVATION_STATUS_LABELS[key] ?? titleize(status);
}

export function formatPaymentStatus(status: string | undefined): string {
  if (!status) return 'Unknown';
  const key = status.toLowerCase() as PaymentStatus;
  return PAYMENT_STATUS_LABELS[key] ?? titleize(status);
}

export function formatPaymentMethod(method: string | undefined): string {
  if (!method) return '—';
  const key = method.toLowerCase() as PaymentMethod;
  return PAYMENT_METHOD_LABELS[key] ?? titleize(method);
}

export function formatPaymentType(type: string | undefined): string {
  if (!type) return 'Payment';
  return titleize(type);
}

export function formatCurrency(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe);
}

export function formatDisplayDate(
  value: string | undefined,
  month: 'short' | 'long' = 'short'
): string {
  if (!value) return '—';
  const trimmed = value.trim();
  const date = /^\d{4}-\d{2}-\d{2}$/.test(trimmed)
    ? new Date(`${trimmed}T00:00:00`)
    : new Date(trimmed);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat(undefined, {
    month,
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function formatDisplayDateTime(value: string | undefined): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export function getDisplayReservationCode(
  code: string | undefined,
  id: number | undefined
): string {
  if (code && code.trim()) return code.trim();
  if (id !== undefined && Number.isFinite(id)) {
    return `RES-${String(id).padStart(4, '0')}`;
  }
  return '—';
}
