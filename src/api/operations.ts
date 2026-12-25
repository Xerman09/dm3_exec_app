import { apiClient, ApiClientError } from '@/api/client';
import type { ApiResponse, PaginationMeta } from '@/types/api';

export interface DeliveryItem {
  barcode: string;
  status: string;
  created_date: string | null;
  deliver_date: string | null;
  route: string | null;
  delivered_by: string | null;
  has_signature: boolean;
  patient_initials: string;
}

export interface DeliveriesResult {
  summary: {
    total: number;
    pending: number;
    delivered: number;
    missing_signature: number;
  };
  items: DeliveryItem[];
  meta: PaginationMeta;
}

export interface SwoItem {
  barcode: string;
  status: string;
  type: string | null;
  created_date: string | null;
  days_pending: number;
  created_by: string | null;
  patient_initials: string;
}

export interface SwoResult {
  summary: {
    total: number;
    signed: number;
    unsigned: number;
    overdue_7d: number;
  };
  items: SwoItem[];
  meta: PaginationMeta;
}

export interface BarcodeNoteItem {
  id: number;
  barcode: string;
  status_label: string;
  notes: string;
  created_at: string | null;
  author_username: string;
  patient_initials: string;
}

export interface BarcodeNotesResult {
  summary: {
    total_notes_30d: number;
    unique_barcodes_30d: number;
  };
  items: BarcodeNoteItem[];
  meta: PaginationMeta;
}

function unwrap<T>(res: ApiResponse<T>): T {
  if (!res.success || res.data === null) {
    throw new ApiClientError(400, res.error ?? { code: 'UNKNOWN', message: 'Request failed.' });
  }
  return res.data;
}

export async function fetchOperationsDeliveries(params: {
  status: 'all' | 'pending' | 'delivered' | 'missing_signature';
  search?: string;
  page?: number;
  limit?: number;
}): Promise<DeliveriesResult> {
  const { data } = await apiClient.get<
    ApiResponse<{ summary: DeliveriesResult['summary']; items: DeliveryItem[] }>
  >('/operations/deliveries', { params });
  const payload = unwrap(data);
  return {
    ...payload,
    meta: data.meta ?? { page: 1, limit: 20, total: payload.items.length, total_pages: 1 },
  };
}

export async function fetchOperationsSwo(params: {
  status: 'all' | 'unsigned' | 'signed' | 'overdue';
  search?: string;
  page?: number;
  limit?: number;
}): Promise<SwoResult> {
  const { data } = await apiClient.get<
    ApiResponse<{ summary: SwoResult['summary']; items: SwoItem[] }>
  >('/operations/swo', { params });
  const payload = unwrap(data);
  return {
    ...payload,
    meta: data.meta ?? { page: 1, limit: 20, total: payload.items.length, total_pages: 1 },
  };
}

export async function fetchOperationsBarcodeNotes(params: {
  search?: string;
  page?: number;
  limit?: number;
}): Promise<BarcodeNotesResult> {
  const { data } = await apiClient.get<
    ApiResponse<{ summary: BarcodeNotesResult['summary']; items: BarcodeNoteItem[] }>
  >('/operations/barcode-notes', { params });
  const payload = unwrap(data);
  return {
    ...payload,
    meta: data.meta ?? { page: 1, limit: 20, total: payload.items.length, total_pages: 1 },
  };
}
