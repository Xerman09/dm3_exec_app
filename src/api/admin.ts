import { apiClient, ApiClientError } from '@/api/client';
import type { ApiResponse, PaginationMeta } from '@/types/api';

export interface AdminBusinessDetail {
  acc_no: number;
  name: string;
  status: string;
  street_add: string;
  city: string;
  state: string;
  zip: string;
  phone: string;
  email: string;
  fax: string;
  npi: string;
  manager_name: string;
  logo_url: string | null;
  created_at: string | null;
}

export interface StaffUserItem {
  id: number;
  username: string;
  full_name: string | null;
  email: string | null;
  role: string;
  status: 'active' | 'inactive';
  totp_enabled: boolean;
  last_login: string | null;
  is_self: boolean;
}

export interface StaffUsersResult {
  summary: {
    total: number;
    active: number;
    inactive: number;
  };
  users: StaffUserItem[];
}

export interface ComplaintItem {
  barcode: string;
  status: string;
  is_resolved: boolean;
  datetime_received: string | null;
  description: string;
  admin_action: string | null;
  resolved_by: string | null;
  received_by: string | null;
  patient_initials: string;
}

export interface ComplaintsResult {
  summary: {
    total: number;
    open: number;
    resolved: number;
  };
  items: ComplaintItem[];
  meta: PaginationMeta;
}

export interface AuditLogItem {
  id: number;
  username: string;
  user_role: string;
  action_type: string;
  entity_type: string;
  entity_id: string;
  description: string;
  ip_address: string;
  created_at: string | null;
}

export interface AuditLogsResult {
  items: AuditLogItem[];
  meta: PaginationMeta;
}

function unwrap<T>(res: ApiResponse<T>): T {
  if (!res.success || res.data === null) {
    throw new ApiClientError(400, res.error ?? { code: 'UNKNOWN', message: 'Request failed.' });
  }
  return res.data;
}

export async function fetchBusinessProfile(): Promise<AdminBusinessDetail> {
  const { data } = await apiClient.get<ApiResponse<{ business: AdminBusinessDetail }>>(
    '/admin/business',
  );
  return unwrap(data).business;
}

export async function updateBusinessProfile(
  payload: Partial<
    Pick<
      AdminBusinessDetail,
      'name' | 'phone' | 'email' | 'fax' | 'street_add' | 'city' | 'state' | 'zip' | 'manager_name' | 'npi'
    >
  >,
): Promise<AdminBusinessDetail> {
  const { data } = await apiClient.put<ApiResponse<{ business: AdminBusinessDetail }>>(
    '/admin/business',
    payload,
  );
  return unwrap(data).business;
}

export async function fetchStaffUsers(params?: {
  status?: 'all' | 'active' | 'inactive';
  search?: string;
}): Promise<StaffUsersResult> {
  const { data } = await apiClient.get<ApiResponse<StaffUsersResult>>('/admin/users', { params });
  return unwrap(data);
}

export async function updateStaffStatus(
  userId: number,
  status: 'active' | 'inactive',
): Promise<void> {
  const { data } = await apiClient.patch<ApiResponse<{ user_id: number; status: string }>>(
    '/admin/users/status',
    { user_id: userId, status },
  );
  unwrap(data);
}

export async function fetchComplaints(params: {
  status: 'all' | 'open' | 'resolved';
  search?: string;
  page?: number;
  limit?: number;
}): Promise<ComplaintsResult> {
  const { data } = await apiClient.get<
    ApiResponse<{ summary: ComplaintsResult['summary']; items: ComplaintItem[] }>
  >('/admin/complaints', { params });
  const payload = unwrap(data);
  return {
    ...payload,
    meta: data.meta ?? { page: 1, limit: 20, total: payload.items.length, total_pages: 1 },
  };
}

export async function fetchAuditLogs(params: {
  action?: string;
  page?: number;
  limit?: number;
}): Promise<AuditLogsResult> {
  const { data } = await apiClient.get<ApiResponse<{ items: AuditLogItem[] }>>(
    '/admin/audit-logs',
    { params },
  );
  const payload = unwrap(data);
  return {
    ...payload,
    meta: data.meta ?? { page: 1, limit: 25, total: payload.items.length, total_pages: 1 },
  };
}
