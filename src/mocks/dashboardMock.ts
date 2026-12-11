import type { DashboardData } from '../types/dashboard';

/** Temporary sample data for the admin dashboard while the API contract is pending. */
export const dashboardMock: DashboardData = {
  stats: {
    totalRooms: 48,
    availableRooms: 17,
    occupiedRooms: 29,
    totalReservations: 1264,
    todaysCheckIns: 8,
    todaysCheckOuts: 6,
    totalRevenue: 184_750,
    todaysRoomRevenue: 2_460,
  },
  revenue: [
    { date: '2026-12-05', revenue: 1850 },
    { date: '2026-12-06', revenue: 2320 },
    { date: '2026-12-07', revenue: 1980 },
    { date: '2026-12-08', revenue: 2740 },
    { date: '2026-12-09', revenue: 2210 },
    { date: '2026-12-10', revenue: 3160 },
    { date: '2026-12-11', revenue: 2460 },
  ],
  occupancy: {
    totalRooms: 48,
    occupiedRooms: 29,
    availableRooms: 17,
    readyForCheckIn: 14,
    offlineRooms: 2,
    sellableRooms: 46,
  },
  recentReservations: [
    { id: 'HR-2048', guestName: 'Sokha Chan', roomType: 'Deluxe King', arrival: '2026-12-11', status: 'confirmed' },
    { id: 'HR-2047', guestName: 'Maya Chen', roomType: 'Garden Suite', arrival: '2026-12-11', status: 'checked_in' },
    { id: 'HR-2046', guestName: 'Dara Vann', roomType: 'Standard Twin', arrival: '2026-12-12', status: 'pending' },
    { id: 'HR-2045', guestName: 'Lina Sok', roomType: 'Deluxe King', arrival: '2026-12-12', status: 'confirmed' },
    { id: 'HR-2044', guestName: 'James Rivera', roomType: 'River View Suite', arrival: '2026-12-13', status: 'confirmed' },
  ],
};
