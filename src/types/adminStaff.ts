export interface AdminStaffAccount {
  id: number;
  name: string;
  email: string;
  role: string;
  isActive: boolean | null;
}

export interface AdminStaffListResult {
  data: AdminStaffAccount[];
  total?: number;
}
