# User Management Backend Handoff

## Purpose

The Admin **User Management** module (for managing **Receptionist** accounts — not hotel guests or customers) is built and ready in the frontend without mock data or invented endpoint URLs. This document lists the Laravel API details needed to connect the frontend to the live backend.

## Frontend status

- Routes wired under `Adminlayout` with existing `requireAuth: true, role: 'admin'` protection:
  - `/admin/users` (`users`) — User List
  - `/admin/users/create` (`user-create`) — Create User
  - `/admin/users/:id` (`user-detail`) — User Details
  - `/admin/users/:id/edit` (`user-edit`) — Edit User
  - `/admin/user` redirects to `/admin/users`
- Sidebar entry updated to **User Management**.
- Components created under `src/components/admin/users/`:
  - `UserTable.vue`
  - `UserForm.vue`
  - `UserStatusBadge.vue`
  - `UserStatusDialog.vue`
- Views created under `src/views/admin/users/`:
  - `UserList.vue`
  - `CreateUser.vue`
  - `UserDetails.vue`
  - `EditUser.vue`
- Service created at `src/services/userService.ts` using the shared Axios client (`src/services/api.ts`) with Bearer token interceptor.
- Types created at `src/types/user.ts` (never exposes password or password hash fields).

## Environment configuration required after backend confirmation

Do not invent routes. Once the backend team confirms the contract, configure these variables in the frontend root `.env`:

| Variable | Description | Example format (replace with confirmed value) |
| --- | --- | --- |
| `VITE_USERS_ENDPOINT` | Base endpoint for list (`GET`), create (`POST`), detail (`GET /:id`), and update (`PUT`/`PATCH /:id`) | Confirmed path from Laravel routes |
| `VITE_USERS_UPDATE_METHOD` | HTTP method for updating user `name` and `email` | `PUT` or `PATCH` |
| `VITE_USERS_ACTIVATE_ENDPOINT` | Endpoint template for activating an account (supports `:id` placeholder) | Confirmed path containing `:id` |
| `VITE_USERS_DEACTIVATE_ENDPOINT` | Endpoint template for deactivating an account (supports `:id` placeholder) | Confirmed path containing `:id` |
| `VITE_USERS_STATUS_METHOD` | HTTP method for activate/deactivate requests | `PATCH`, `POST`, or `PUT` |
| `VITE_USERS_CREATE_ROLE` | Optional role string to send on create (leave blank if backend assigns Receptionist automatically) | Confirmed role value (e.g., if required) |
| `VITE_USERS_SEND_PASSWORD_CONFIRMATION` | Set to `true` only if backend requires `password_confirmation` on create | `true` or `false` |

## API details to confirm with the backend team

1. **List Users (`GET`)**
   - Exact route path (relative to `/api`).
   - Does it return only Receptionist accounts by default, or is a `role` query parameter required?
   - Supported query params: `search`, `status` (e.g., `active` / `inactive`), `page`, `per_page`.
   - Exact JSON pagination shape:
     - `data.data` with `data.current_page`, `data.per_page`, `data.total`, `data.last_page` (Laravel paginator inside `data`), OR
     - `data` array with top-level `meta` pagination object.
2. **Create User (`POST`)**
   - Exact route path.
   - Required fields: `name`, `email`, `password`.
   - Password policy rules (min length, uppercase, numbers, symbols).
   - Whether `password_confirmation` is required.
   - Whether the backend automatically assigns the Receptionist role or expects a `role` value (and the exact string, e.g., `staff` vs `receptionist`).
   - Validation error format (expected Laravel 422 `{ message, errors: { field: [...] } }`).
3. **User Details (`GET`)**
   - Exact route path with ID.
   - Exact user fields returned (`id`, `name`, `email`, `role`, `is_active` or `status`, `created_at`, `updated_at`).
   - Confirm passwords and password hashes are never included in the response.
4. **Edit User (`PUT` or `PATCH`)**
   - Exact route path and HTTP method (`PUT` or `PATCH`).
   - Confirm `name` and `email` are accepted without requiring `password` or `role`.
5. **Activate / Deactivate Account**
   - Exact routes and HTTP methods (`PATCH`, `POST`, or `PUT`).
   - Whether the endpoints return the updated user record or just a success message.
6. **Authorization**
   - Confirm all endpoints enforce Admin-only authorization on the backend and return `403` for non-admin users (such as Receptionists).
