// Temporary front desk dashboard samples. Replace with a confirmed staff dashboard API contract.
export const staffDashboardMock = {
  stats: [
    { label: "Today's Reservations", value: '12', detail: 'Arrivals and stays today', icon: 'calendar' },
    { label: 'Available Rooms', value: '18', detail: 'Ready for assignment', icon: 'door' },
    { label: 'Occupied Rooms', value: '34', detail: 'Currently checked in', icon: 'bed' },
    { label: "Today's Check-ins", value: '8', detail: '3 guests still expected', icon: 'checkin' },
    { label: "Today's Check-outs", value: '6', detail: '2 departures remaining', icon: 'checkout' },
    { label: 'Pending Reservations', value: '4', detail: 'Awaiting confirmation', icon: 'pending' },
  ],
  checkIns: [
    { guest: 'Sokha Chan', code: 'SR-2048', room: '302', time: '10:30 AM', status: 'Confirmed' },
    { guest: 'Dara Vann', code: 'SR-2051', room: '108', time: '12:00 PM', status: 'Confirmed' },
    { guest: 'Malis Chea', code: 'SR-2054', room: '215', time: '2:30 PM', status: 'Pending' },
  ],
  checkOuts: [
    { guest: 'Sophea Lim', code: 'SR-1982', room: '401', time: '11:00 AM', payment: 'Paid' },
    { guest: 'Vicheka Nhem', code: 'SR-1990', room: '207', time: '12:00 PM', payment: 'Balance due' },
    { guest: 'Rithy Sok', code: 'SR-1997', room: '115', time: '1:00 PM', payment: 'Paid' },
  ],
  activities: [
    { title: 'Reservation confirmed', detail: 'SR-2054 · Malis Chea', time: '9:42 AM', kind: 'reservation' },
    { title: 'Guest checked in', detail: 'Room 302 · Sokha Chan', time: '9:15 AM', kind: 'checkin' },
    { title: 'Payment recorded', detail: 'SR-1982 · $180.00', time: '8:50 AM', kind: 'payment' },
    { title: 'Room marked available', detail: 'Room 115 · Housekeeping', time: '8:20 AM', kind: 'room' },
  ],
};
