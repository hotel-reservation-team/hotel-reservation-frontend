export type AppRole = 'admin' | 'receptionist';

/** Convert backend role labels to the app's two supported permission groups. */
export function normalizeRole(role: unknown): AppRole | null {
  if (typeof role !== 'string') return null;

  const value = role.trim().toLowerCase();
  if (value === 'admin' || value === 'administrator') return 'admin';
  if (value === 'staff' || value === 'receptionist') return 'receptionist';

  return null;
}

export function dashboardPath(role: unknown): string | null {
  const normalizedRole = normalizeRole(role);
  if (normalizedRole === 'admin') return '/admin/dashboard';
  if (normalizedRole === 'receptionist') return '/staff/staffdashboard';
  return null;
}
