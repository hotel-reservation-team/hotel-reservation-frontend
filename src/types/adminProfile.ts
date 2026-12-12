export interface AdminProfile {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  username?: string;
  role: string;
  is_active?: boolean;
  avatar_url?: string | null;
}

export interface UpdateAdminProfileInput {
  name: string;
  email: string;
  username?: string;
}

export interface ChangeAdminPasswordInput {
  currentPassword: string;
  newPassword: string;
  passwordConfirmation: string;
}
