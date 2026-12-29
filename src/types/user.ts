export type ManagedUserStatus = 'active' | 'inactive';

export interface ManagedUser {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  status: ManagedUserStatus;
  createdAt: string;
  updatedAt: string;
}

export interface UserListFilters {
  search?: string;
  status?: ManagedUserStatus;
  page?: number;
  per_page?: number;
}

export interface UserPage {
  data: ManagedUser[];
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
}

export interface CreateUserInput {
  name: string;
  email: string;
  password: string;
  passwordConfirmation?: string;
}

export interface UpdateUserPayload {
  name: string;
  email: string;
}

export type UserValidationErrors = Record<string, string[]>;
