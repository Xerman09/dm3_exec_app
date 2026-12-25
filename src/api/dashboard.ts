import { apiClient, ApiClientError } from '@/api/client';
import type { ApiResponse } from '@/types/api';

export interface DashboardSummary {
  range: {
    start_date: string | null;
    end_date: string | null;
  };
  total_patients: number;
  total_doctors: number;
  swo: {
    signed: number;
    unsigned: number;
    others: number;
    total: number;
  };
  delivery: {
    pending: number;
    delivered: number;
    others: number;
    total: number;
  };
  billing_snapshot: {
    period_start: string | null;
    period_end: string | null;
    delivered_total: number;
    delivered_billed: number;
    delivered_unbilled: number;
    billing_rate_pct: number;
  };
  activity_trend: {
    date: string;
    label: string;
    count: number;
  }[];
}

export interface AnnouncementItem {
  id: number;
  title: string;
  content: string;
  type: string;
  posting_date: string | null;
}

export interface ActionItem {
  key: string;
  label: string;
  count: number;
  severity: 'danger' | 'warning' | 'info' | 'ok';
  target: 'operations' | 'billing' | 'more';
}

function unwrap<T>(res: ApiResponse<T>): T {
  if (!res.success || res.data === null) {
    throw new ApiClientError(400, res.error ?? { code: 'UNKNOWN', message: 'Request failed.' });
  }
  return res.data;
}

export async function fetchDashboardSummary(params?: {
  start_date?: string;
  end_date?: string;
}): Promise<DashboardSummary> {
  const { data } = await apiClient.get<ApiResponse<DashboardSummary>>('/dashboard/summary', {
    params,
  });
  return unwrap(data);
}

export async function fetchDashboardAnnouncements(): Promise<AnnouncementItem[]> {
  const { data } = await apiClient.get<ApiResponse<{ announcements: AnnouncementItem[] }>>(
    '/dashboard/announcements',
  );
  return unwrap(data).announcements;
}

export async function fetchDashboardActionItems(): Promise<ActionItem[]> {
  const { data } = await apiClient.get<ApiResponse<{ items: ActionItem[] }>>(
    '/dashboard/action-items',
  );
  return unwrap(data).items;
}
