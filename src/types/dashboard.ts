/** UI-ready dashboard fields. Backend response names are not documented yet. */
export interface DashboardStats {
  totalRooms: number;
  availableRooms: number;
  occupiedRooms: number;
  totalReservations: number;
  todaysCheckIns: number;
  todaysCheckOuts: number;
  totalRevenue: number;
  todaysRoomRevenue: number;
}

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

export type ReservationStatus =
  | 'pending'
  | 'confirmed'
  | 'checked_in'
  | 'checked_out'
  | 'cancelled'
  | string;

export interface RecentReservation {
  id: string | number;
  guestName: string | null;
  roomType: string | null;
  arrival: string | null;
  status: ReservationStatus;
}

export interface DashboardData {
  stats: DashboardStats;
  revenue: RevenueDay[];
  occupancy: RoomOccupancy;
  recentReservations: RecentReservation[];
}
