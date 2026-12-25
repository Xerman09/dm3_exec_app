/**
 * Standardized DM3 Executive REST API (v1) Contract Types
 * All endpoints strictly scope data to the authenticated tenant (acc_no) from the JWT.
 */

export type ExecRole = 'superadmin' | 'admin' | 'owner';

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
}

export interface ApiErrorPayload {
  code: string;
  message: string;
  details?: Record<string, string[]>;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  meta?: PaginationMeta;
  error?: ApiErrorPayload;
}

export interface AuthUser {
  id: number;
  account: number;
  username: string;
  first_name: string | null;
  last_name: string | null;
  email: string | null;
  role: ExecRole;
  status: 'active' | 'inactive';
  totp_enabled: boolean;
  last_login: string | null;
}

export interface BusinessProfile {
  acc_no: number;
  name: string;
  status: 'active' | 'inactive' | 'pending';
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  logo_url?: string | null;
}

export interface TenantContext {
  acc_no: number;
  business_name: string;
  role: ExecRole;
}
