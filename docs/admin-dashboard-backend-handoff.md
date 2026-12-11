# Admin Dashboard Backend Handoff

## Purpose

The Admin Overview currently uses temporary frontend mock data. This document describes the dashboard data the frontend needs so the backend team can provide the endpoint and response contract.

## Frontend status

- The dashboard UI is in place. It displays property statistics, a daily revenue bar chart, room occupancy, and recent reservations.
- Sample data is defined separately in `src/mocks/dashboardMock.ts` and follows the shared `DashboardData` TypeScript interface.
- Mock mode is currently enabled in `src/stores/dashboard.ts`, so the dashboard does not call the backend yet.
- `src/services/dashboard.service.ts` has a `getDashboard()` API function. It reads `VITE_DASHBOARD_ENDPOINT`, but its response mapper is intentionally unfinished until the backend route and response schema are confirmed.
- The existing Axios client handles the API base URL and adds the saved bearer token when available. No backend endpoint or authentication change has been made in this frontend work.

## Information needed from the backend team

Please provide or confirm:

1. The dashboard route and HTTP method. The frontend service is prepared to make a `GET` request.
2. The exact JSON response, including whether it is returned directly or inside a wrapper such as `data`.
3. The definitions used for each statistic, especially total reservations, revenue, available rooms, and occupied rooms.
4. The reporting currency and property timezone. Revenue is currently formatted as USD in the UI.
5. The date range for daily revenue. The chart is designed for the latest seven days.
6. The sort order and number of recent reservations to return, plus the allowed status values.
7. The expected error response for unauthorized requests and server errors.

## Expected dashboard data shape

The frontend's shared type is `DashboardData`. A response matching this structure can be used directly; if the Laravel response differs, please share the actual response so the frontend can map it safely.

```json
{
  "stats": {
    "totalRooms": 48,
    "availableRooms": 17,
    "occupiedRooms": 29,
    "totalReservations": 1264,
    "todaysCheckIns": 8,
    "todaysCheckOuts": 6,
    "totalRevenue": 184750,
    "todaysRoomRevenue": 2460
  },
  "revenue": [
    { "date": "2026-12-05", "revenue": 1850 },
    { "date": "2026-12-06", "revenue": 2320 },
    { "date": "2026-12-07", "revenue": 1980 },
    { "date": "2026-12-08", "revenue": 2740 },
    { "date": "2026-12-09", "revenue": 2210 },
    { "date": "2026-12-10", "revenue": 3160 },
    { "date": "2026-12-11", "revenue": 2460 }
  ],
  "occupancy": {
    "totalRooms": 48,
    "occupiedRooms": 29,
    "availableRooms": 17,
    "readyForCheckIn": 14,
    "offlineRooms": 2,
    "sellableRooms": 46
  },
  "recentReservations": [
    {
      "id": "HR-2048",
      "guestName": "Sample Guest",
      "roomType": "Deluxe King",
      "arrival": "2026-12-11",
      "status": "confirmed"
    }
  ]
}
```

### Field notes

- `date` and `arrival` should use `YYYY-MM-DD` dates.
- Revenue values should be JSON numbers, not formatted strings such as `"$1,850"`.
- The UI accepts reservation statuses such as `pending`, `confirmed`, `checked_in`, `checked_out`, and `cancelled`.
- The sample numbers above are illustrative only; the backend should return real property data.

## Steps to connect the backend

After the team confirms the route and response schema:

1. Set `VITE_DASHBOARD_ENDPOINT` to the confirmed route in the frontend environment configuration. Do not guess or create a route based on this example.
2. Implement `mapDashboardResponse()` in `src/services/dashboard.service.ts` to map the actual Laravel response into `DashboardData`.
3. Set `USE_DASHBOARD_MOCK` to `false` in `src/stores/dashboard.ts` so `fetchDashboard()` calls the existing `getDashboard()` function.
4. Verify the dashboard values and error handling with the backend response.

## Message to send

> The Admin Overview UI is ready and currently displays temporary mock data. Could you confirm the dashboard `GET` endpoint and share its exact JSON response schema? The frontend needs property totals, today's check-ins and check-outs, total and daily revenue, room occupancy counts, and recent reservations. Please also confirm the currency, property timezone, seven-day revenue date range, reservation sort order/status values, and error response. Once confirmed, I can map your response to the existing `DashboardData` type and switch the dashboard from mock mode to the API.
