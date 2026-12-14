import api from './api';
import type { AdminProfile, ChangeAdminPasswordInput, UpdateAdminProfileInput } from '../types/adminProfile';

// Set these only after confirming the corresponding backend routes and payload contract.
const profileEndpoint = import.meta.env.VITE_ADMIN_PROFILE_ENDPOINT?.trim();
const passwordEndpoint = import.meta.env.VITE_ADMIN_PASSWORD_ENDPOINT?.trim();

export async function getAdminProfile(): Promise<AdminProfile> {
  if (!profileEndpoint) throw new Error('Admin profile API is not configured.');
  const response = await api.get<AdminProfile>(profileEndpoint);
  return response.data;
}

export async function updateAdminProfile(input: UpdateAdminProfileInput): Promise<AdminProfile> {
  if (!profileEndpoint) throw new Error('Admin profile API is not configured.');
  // TODO: Confirm the update method, accepted request fields, and response mapping with the backend.
  const response = await api.put<AdminProfile>(profileEndpoint, input);
  return response.data;
}

export async function changeAdminPassword(input: ChangeAdminPasswordInput): Promise<void> {
  if (!passwordEndpoint) throw new Error('Admin password API is not configured.');
  // TODO: Confirm the request field names and HTTP method with the backend before enabling this operation.
  await api.put(passwordEndpoint, input);
}
