export interface Reservation {
  id: number
  guestName: string
  email: string
  phone: string
  roomNumber: string
  roomType: string
  checkIn: string
  checkOut: string
  totalPrice: number
  status: 'Confirmed' | 'Pending' | 'Cancelled'
  adults?: number
  children?: number
  nightlyRate?: number
  specialRequests?: string
  createdAt?: string
}
