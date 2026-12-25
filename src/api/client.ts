import { create, type AxiosError, type InternalAxiosRequestConfig } from 'axios';

import { env } from '@/config/env';
import { useAuthStore } from '@/store/authStore';
import type { ApiErrorPayload, ApiResponse } from '@/types/api';
import { tokenStorage } from '@/utils/secureStorage';

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: Record<string, string[]>;

  constructor(status: number, payload: ApiErrorPayload) {
    super(payload.message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = payload.code;
    this.details = payload.details;
  }
}

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

interface RefreshResponseData {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  token_type: 'Bearer';
}

export const apiClient = create({
  baseURL: env.apiBaseUrl,
  timeout: 15000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

const refreshClient = create({
  baseURL: env.apiBaseUrl,
  timeout: 15000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

let refreshPromise: Promise<string> | null = null;

async function performTokenRefresh(): Promise<string> {
  const refreshToken = await tokenStorage.getRefreshToken();
  if (!refreshToken) {
    throw new Error('Missing refresh token');
  }

  const res = await refreshClient.post<ApiResponse<RefreshResponseData>>('/auth/refresh', {
    refresh_token: refreshToken,
  });

  const data = res.data?.data;
  if (!res.data?.success || !data?.access_token || !data?.refresh_token) {
    throw new Error('Invalid refresh response');
  }

  await tokenStorage.saveTokens(data.access_token, data.refresh_token);
  return data.access_token;
}

/**
 * Attach Bearer JWT & Device ID on every outgoing request.
 */
apiClient.interceptors.request.use(async (config) => {
  const [accessToken, deviceId] = await Promise.all([
    tokenStorage.getAccessToken(),
    tokenStorage.getOrCreateDeviceId(),
  ]);

  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  config.headers['X-Device-Id'] = deviceId;

  return config;
});

/**
 * Single-flight 401 token refresh + standardized ApiClientError normalization.
 */
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiResponse<unknown>>) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;
    const status = error.response?.status ?? 0;
    const url = originalRequest?.url ?? '';

    const isAuthEndpoint =
      url.includes('/auth/login') ||
      url.includes('/auth/mfa/verify') ||
      url.includes('/auth/refresh');

    if (status === 401 && originalRequest && !originalRequest._retry && !isAuthEndpoint) {
      originalRequest._retry = true;

      try {
        if (!refreshPromise) {
          refreshPromise = performTokenRefresh().finally(() => {
            refreshPromise = null;
          });
        }
        const newAccessToken = await refreshPromise;
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return apiClient(originalRequest);
      } catch {
        await useAuthStore.getState().clearSession();
      }
    }

    const serverError = error.response?.data?.error;
    if (serverError) {
      return Promise.reject(new ApiClientError(status, serverError));
    }

    return Promise.reject(
      new ApiClientError(status, {
        code: status === 0 ? 'NETWORK_ERROR' : 'REQUEST_FAILED',
        message:
          status === 0
            ? 'Unable to reach DM3 server. Please check your network connection.'
            : 'An unexpected error occurred. Please try again.',
      }),
    );
  },
);
