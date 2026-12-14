/** Fields returned by GET /api/admin/dashboard. */
export interface DashboardData {
  total_rooms: number;
  available_rooms: number;
  total_bookings: number;
  recent_bookings: RecentBooking[];
}

export interface RecentBooking {
  id: number;
  status: string;
  check_in_date: string | null;
  check_out_date: string | null;
  room: {
    id: number;
    room_number: string;
    room_type: string;
  };
}

// Kept for the existing Revenue Statistics and Room Occupancy components.
export interface RevenueDay {
  date: string;
  revenue: number;
}

export interface RoomOccupancy {
  totalRooms: number;
  occupiedRooms: number;
  availableRooms: number;
  readyForCheckIn: number;
  offlineRooms: number;
  sellableRooms: number;
}
