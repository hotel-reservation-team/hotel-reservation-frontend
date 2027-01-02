export function getReservationPaths(currentPath: string) {
  const isStaff = currentPath.startsWith('/staff/');
  const list = isStaff ? '/staff/reservations' : '/admin/reservation';
  const dashboard = isStaff ? '/staff/staffdashboard' : '/admin/dashboard';

  return {
    dashboard,
    list,
    create: isStaff ? `${list}/new` : `${list}/create`,
    detail: (id: string | number) => `${list}/${id}`,
    edit: (id: string | number) => `${list}/${id}/edit`,
    payment: (id: string | number) => `${list}/${id}/payment`,
  };
}
