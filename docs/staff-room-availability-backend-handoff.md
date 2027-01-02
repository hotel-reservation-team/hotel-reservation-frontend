# Staff Room Availability Backend Handoff

## Frontend integration available

The frontend repository contains no Laravel routes, controllers, models, or live response samples. The route strings below are the endpoints currently configured by the frontend, not backend-source-verified contracts.

- `GET /admin/rooms` supplies paginated rooms, including room number, type, capacity, room status, housekeeping status, and description.
- `GET /admin/room-types` supplies paginated room types, including capacity, base nightly rate, active/draft status, and image URL.
- `GET /operations/reservations` supplies paginated reservation room IDs/numbers, stay dates, and reservation status.
- `POST /operations/reservations` is used by the existing reservation create flow. The server must remain the final authority for overlap checks when saving.

The Staff Availability page uses those existing reads, loads all pages, excludes maintenance/non-ready rooms, and checks overlapping `pending`, `confirmed`, and `checked_in` reservations. Cancelled and checked-out reservations do not block a date range. The selected room and dates are carried into the existing create-reservation form.

## Backend confirmation needed

No date-based availability GET route is declared in the frontend. The frontend cannot verify that its overlap rules exactly match the backend or make search-to-create atomic. Please confirm the backend's blocking statuses, room readiness rules, and receptionist read permissions for the existing `/admin/rooms` and `/admin/room-types` GET routes.

For an authoritative result, provide an existing availability route or confirm a new backend contract that accepts check-in date, check-out date, room type, adults, and children. Its response should return only rooms that pass the backend's reservation-overlap and operational-status rules, with room number, room type, image URL, capacity, rate, and current status. The create-reservation endpoint must repeat the conflict check to prevent concurrent bookings.

## Staff dashboard summary required

The staff dashboard also needs a receptionist-authorized summary endpoint. The frontend currently has no confirmed route for these totals and must not call the admin-only `GET /api/admin/dashboard` as a receptionist.

Please confirm an existing endpoint or provide a separate route and response contract with:

```json
{
  "data": {
    "total_rooms": 0,
    "occupied_rooms": 0,
    "available_rooms": 0,
    "room_occupancy": {
      "available": 0,
      "occupied": 0,
      "unavailable": 0
    },
    "today_is_check_in": 0,
    "today_is_check_out": 0
  }
}
```

The endpoint must authorize Receptionist accounts and compute availability as room status `available` plus housekeeping status `ready`, with occupied and unavailable counts matching the backend's definitions. Until this contract is confirmed, the staff dashboard displays these six values as unavailable and does not query an admin route or approximate them from paginated lists.
