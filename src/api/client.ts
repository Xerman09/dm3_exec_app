import { create, type AxiosError } from 'axios';

import { env } from '@/config/env';
import type { ApiErrorPayload, ApiResponse } from '@/types/api';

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

export const apiClient = create({
  baseURL: env.apiBaseUrl,
  timeout: 15000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

/**
 * Normalize Axios errors into a predictable ApiClientError.
 * Phase 2 will attach Bearer JWT and single-flight refresh interceptors here.
 */
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiResponse<unknown>>) => {
    const status = error.response?.status ?? 0;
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
