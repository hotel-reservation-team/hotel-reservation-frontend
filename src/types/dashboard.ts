/** Fields returned by GET /api/admin/dashboard. */
export interface DashboardData {
  total_rooms: number;
  occupied_rooms: number;
  available_rooms: number;
  today_is_check_in: number;
  today_is_check_out: number;
  total_revenue?: number | null;
  today_is_room_revenue?: number | null;
  revenue_statistics: RevenueDay[];
  room_occupancy: RoomOccupancy;
  total_bookings: number;
  recent_bookings: RecentBooking[];
  reservations: ReservationSummary;
}

export interface RecentBooking {
  id: number;
  status: string;
  check_in_date: string | null;
  check_out_date: string | null;
  created_at: string;
  room: {
    id: number;
    room_number: string;
    room_type: string;
  };
}

export interface RevenueDay {
  date: string;
  revenue: number;
}

export interface RoomOccupancy {
  total_rooms: number;
  available: number;
  occupied: number;
  unavailable: number;
}

export interface ReservationSummary {
  total: number;
  pending: number;
  confirmed: number;
  cancelled: number;
}
