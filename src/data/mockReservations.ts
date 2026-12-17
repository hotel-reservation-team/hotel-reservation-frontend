import type { Reservation } from '../types/reservation';
import { reactive } from 'vue';

export const mockReservations = reactive<Reservation[]>([
  { id: 1, guestName: 'John Smith', email: 'john@gmail.com', phone: '+855 12 345 678', roomNumber: '201', roomType: 'Deluxe', checkIn: '2026-12-15', checkOut: '2026-12-18', totalPrice: 150, status: 'Confirmed' },
  { id: 2, guestName: 'Sarah Johnson', email: 'sarah@gmail.com', phone: '+855 98 765 432', roomNumber: '305', roomType: 'Standard', checkIn: '2026-12-16', checkOut: '2026-12-19', totalPrice: 90, status: 'Pending' },
  { id: 3, guestName: 'David Lee', email: 'david@gmail.com', phone: '+855 10 234 567', roomNumber: '402', roomType: 'Suite', checkIn: '2026-12-17', checkOut: '2026-12-20', totalPrice: 240, status: 'Cancelled' },
  { id: 4, guestName: 'Maya Chen', email: 'maya@gmail.com', phone: '+855 16 222 111', roomNumber: '108', roomType: 'Garden', checkIn: '2026-12-20', checkOut: '2026-12-23', totalPrice: 180, status: 'Confirmed' },
  { id: 5, guestName: 'Sokha Vann', email: 'sokha@gmail.com', phone: '+855 11 333 444', roomNumber: '210', roomType: 'Deluxe', checkIn: '2026-12-22', checkOut: '2026-12-25', totalPrice: 165, status: 'Pending' },
  { id: 6, guestName: 'Amelia Brown', email: 'amelia@gmail.com', phone: '+855 97 555 666', roomNumber: '501', roomType: 'Suite', checkIn: '2026-12-26', checkOut: '2026-12-29', totalPrice: 315, status: 'Confirmed' },
]);
