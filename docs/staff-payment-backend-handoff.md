# Staff Payment Overview Backend Handoff

## Frontend audit

The accessible repository contains only the Vue frontend. No Laravel route files, payment controllers, payment models, or real API response samples are available here, so the backend contracts below are not independently verified.

The frontend currently uses the shared Axios instance in `src/services/api.ts`. It takes its base URL from `VITE_API_BASE_URL` in production and adds the stored bearer token to requests.

Existing payment writes in `src/services/paymentService.ts` are:

- `POST /operations/reservations/{reservationId}/deposit-payment`
- `POST /operations/reservations/{reservationId}/check-in-payment`

Both routes are already used by the current reservation payment and check-in workflows. This handoff does not propose changing either workflow.

Existing reads in `src/services/reservationService.ts` are:

- `GET /operations/reservations` with pagination parameters
- `GET /operations/reservations/{id}`

The reservation response mapper supports `payment_status`, `remaining_amount`, and an optional nested `payments` array. The nested payment fields currently supported are `id`, `payment_type`/`type`, `amount`, `payment_method`/`method`, `transaction_reference`, `paid_at`/`created_at`, and recorder information.

There is no separate payment-list or payment-summary GET endpoint declared in the frontend. This does not prove that the backend has no such route; the Laravel source was not available to inspect.

## Data needed to verify the dashboard

Please confirm whether the existing reservation list response returns the complete payment history for every reservation. If it does, provide a real response sample showing the exact field names and wrapper/pagination structure.

The frontend mapper now accepts optional transaction `payment_status` or `status` fields. No backend response was available to confirm whether either field is actually returned, or whether the nested `payments` array contains only successfully recorded transactions. Without one of those guarantees:

- successful revenue cannot be distinguished from pending or failed transactions;
- recent payment status cannot be shown accurately per transaction;
- the number of pending payment transactions cannot be counted accurately.

Reservation-level `payment_status` (`unpaid`, `partially_paid`, `paid`) and `remaining_amount` can describe aggregate reservation balances, but do not by themselves identify pending/failed payment transactions. Please confirm the intended definition of “Pending Payments.”

Please also confirm:

1. Whether the list route includes nested `payments`; otherwise, the existing detail route must be used to retrieve histories, or the backend must identify an existing payment-list route.
2. Which transaction status values mean successful, pending, and failed.
3. Whether every row in nested `payments` represents a successful recorded transaction.
4. Which payment types represent deposits and remaining balances.
5. The property timezone used to determine “today,” and the currency returned for amounts.
6. Whether `remaining_amount` is the current outstanding balance after recorded payments.

No new endpoint should be added until the backend team confirms that no suitable read endpoint exists and provides its route and response contract.
