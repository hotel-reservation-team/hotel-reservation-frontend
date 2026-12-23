export type ReservationStatus = 'Pending' | 'Confirmed' | 'Cancelled' | 'Checked In' | 'Checked Out'
export type PaymentStatus = 'Unpaid' | 'Paid' | (string & {})

export interface ReservationPayment {
  type: string
  amount: number
  method: string
  transactionReference: string
  paidAt: string
  adminName: string
}

export interface Reservation {
  id: number
  reservationCode?: string
  roomId?: string
  guestName: string
  email: string
  phone: string
  roomNumber: string
  roomType: string
  checkIn: string
  checkOut: string
  totalPrice: number
  status: ReservationStatus
  paymentStatus?: PaymentStatus
  depositAmount?: number
  depositDue?: number
  remainingAmount?: number
  payments?: ReservationPayment[]
  adults?: number
  children?: number
  nightlyRate?: number
  specialRequests?: string
  createdAt?: string
}
