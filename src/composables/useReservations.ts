import { mockReservations } from '../data/mockReservations';
import type { Reservation } from '../types/reservation';

export type ReservationInput = Omit<Reservation, 'id'>;

export function getReservation(id: string | string[] | undefined): Reservation | undefined {
  if (typeof id !== 'string') return undefined;
  return mockReservations.find((reservation) => String(reservation.id) === id);
}

export function createReservation(input: ReservationInput): Reservation {
  const nextId = Math.max(0, ...mockReservations.map((reservation) => reservation.id)) + 1;
  const created = { ...input, id: nextId };
  mockReservations.unshift(created);
  return created;
}

export function updateReservation(id: number, input: ReservationInput): Reservation | undefined {
  const index = mockReservations.findIndex((reservation) => reservation.id === id);
  if (index < 0) return undefined;
  const updated = { ...input, id };
  mockReservations.splice(index, 1, updated);
  return updated;
}

export function cancelReservation(id: number): Reservation | undefined {
  const reservation = mockReservations.find((item) => item.id === id);
  if (!reservation) return undefined;
  reservation.status = 'Cancelled';
  return reservation;
}
