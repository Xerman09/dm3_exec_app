import { apiClient, ApiClientError } from '@/api/client';
import type { ApiResponse, PaginationMeta } from '@/types/api';

export interface BillingOverview {
  filters: {
    mode: 'month' | 'year';
    month: string;
    year: string;
    from: string;
    to: string;
  };
  kpis: {
    billed_in_range: number;
    billing_days: number;
    unique_patients_billed: number;
    avg_per_billing_day: number;
    delivered_total: number;
    delivered_billed: number;
    delivered_unbilled: number;
    billing_rate_pct: number;
  };
  payer_breakdown: {
    label: 'Medicaid' | 'Medicare' | 'Other';
    count: number;
  }[];
}

export interface BillingReport {
  period: 'monthly' | 'yearly';
  year: string;
  month: string;
  total_billed: number;
  series: {
    key: string;
    label: string;
    billed: number;
  }[];
}

export interface BillingListItem {
  barcode: string;
  deliver_date: string | null;
  billing_date: string | null;
  billing_status: 'BILLED' | 'PENDING';
  patient_initials: string;
}

export interface BillingListResult {
  items: BillingListItem[];
  meta: PaginationMeta;
}

function unwrap<T>(res: ApiResponse<T>): T {
  if (!res.success || res.data === null) {
    throw new ApiClientError(400, res.error ?? { code: 'UNKNOWN', message: 'Request failed.' });
  }
  return res.data;
}

export async function fetchBillingOverview(params: {
  mode: 'month' | 'year';
  month: string;
  year: string;
}): Promise<BillingOverview> {
  const { data } = await apiClient.get<ApiResponse<BillingOverview>>('/billing/overview', {
    params,
  });
  return unwrap(data);
}

export async function fetchBillingReport(params: {
  period: 'monthly' | 'yearly';
  month: string;
  year: string;
}): Promise<BillingReport> {
  const { data } = await apiClient.get<ApiResponse<BillingReport>>('/billing/reports', {
    params,
  });
  return unwrap(data);
}

export async function fetchBillingList(params: {
  status: 'all' | 'billed' | 'unbilled';
  search?: string;
  page?: number;
  limit?: number;
}): Promise<BillingListResult> {
  const { data } = await apiClient.get<ApiResponse<{ items: BillingListItem[] }>>('/billing/list', {
    params,
  });
  const payload = unwrap(data);
  return {
    items: payload.items,
    meta: data.meta ?? { page: 1, limit: 20, total: payload.items.length, total_pages: 1 },
  };
}
