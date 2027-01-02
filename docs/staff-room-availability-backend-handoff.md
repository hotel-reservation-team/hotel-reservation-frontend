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
