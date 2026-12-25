import { apiClient, ApiClientError } from '@/api/client';
import type { ApiResponse } from '@/types/api';

export interface LabeledCount {
  label: string;
  count: number;
}

export interface BusinessReport {
  period: {
    month: number;
    year: number;
    label: string;
  };
  statuses: LabeledCount[];
  referrals: LabeledCount[];
  deliveries: {
    active_total: number;
    delivered_total: number;
    tcodes_total: number;
    tcodes_new: number;
    tcodes_repeat: number;
    medicare_total: number;
  };
}

export interface StandardReport {
  type: 'weekly' | 'monthly' | 'consolidated';
  label: string;
  from: string;
  to: string;
  funnel: {
    active_patients: number;
    signed_swos: number;
    delivered_orders: number;
    billed_orders: number;
    paid_orders: number;
  };
  top_hcpcs: {
    code: string;
    count: number;
  }[];
}

export interface ReportExportResult {
  filename: string;
  mime_type: string;
  csv_content: string;
}

function unwrap<T>(res: ApiResponse<T>): T {
  if (!res.success || res.data === null) {
    throw new ApiClientError(400, res.error ?? { code: 'UNKNOWN', message: 'Request failed.' });
  }
  return res.data;
}

export async function fetchBusinessReport(params: {
  month: number;
  year: number;
}): Promise<BusinessReport> {
  const { data } = await apiClient.get<ApiResponse<BusinessReport>>('/reports/business', {
    params,
  });
  return unwrap(data);
}

export async function fetchStandardReport(params: {
  type: 'weekly' | 'monthly' | 'consolidated';
  month: string;
  year: string;
}): Promise<StandardReport> {
  const { data } = await apiClient.get<ApiResponse<StandardReport>>('/reports/standard', {
    params,
  });
  return unwrap(data);
}

export async function exportReportCsv(params: {
  report_type: 'business' | 'standard';
  month: string;
  year: string;
}): Promise<ReportExportResult> {
  const { data } = await apiClient.post<ApiResponse<ReportExportResult>>('/reports/export', params);
  return unwrap(data);
}
