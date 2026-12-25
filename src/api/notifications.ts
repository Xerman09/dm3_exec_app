import { Platform } from 'react-native';

import { apiClient, ApiClientError } from '@/api/client';
import type { ApiResponse } from '@/types/api';
import { tokenStorage } from '@/utils/secureStorage';

export interface NotificationItem {
  id: number;
  category: string;
  title: string;
  body: string;
  target_route: string;
  is_read: boolean;
  created_at: string | null;
}

export interface NotificationsResult {
  unread_count: number;
  items: NotificationItem[];
}

function unwrap<T>(res: ApiResponse<T>): T {
  if (!res.success || res.data === null) {
    throw new ApiClientError(400, res.error ?? { code: 'UNKNOWN', message: 'Request failed.' });
  }
  return res.data;
}

export async function registerDeviceTokenApi(expoPushToken: string): Promise<void> {
  const deviceId = await tokenStorage.getOrCreateDeviceId();
  const platform = Platform.OS === 'ios' ? 'ios' : Platform.OS === 'android' ? 'android' : 'web';
  await apiClient.post('/notifications/device-token', {
    device_id: deviceId,
    expo_push_token: expoPushToken,
    platform,
  });
}

export async function unregisterDeviceTokenApi(): Promise<void> {
  const deviceId = await tokenStorage.getOrCreateDeviceId();
  try {
    await apiClient.delete('/notifications/device-token', {
      data: { device_id: deviceId },
    });
  } catch {
    // Ignore network errors during sign-out cleanup
  }
}

export async function fetchNotificationsApi(): Promise<NotificationsResult> {
  const { data } = await apiClient.get<ApiResponse<NotificationsResult>>('/notifications');
  return unwrap(data);
}

export async function markNotificationReadApi(params: { id?: number; all?: boolean }): Promise<void> {
  const { data } = await apiClient.patch<ApiResponse<{ updated: boolean }>>(
    '/notifications/read',
    params,
  );
  unwrap(data);
}
