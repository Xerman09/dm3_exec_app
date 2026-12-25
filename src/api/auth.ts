import { Platform } from 'react-native';

import { apiClient, ApiClientError } from '@/api/client';
import { unregisterDeviceTokenApi } from '@/api/notifications';
import type { ApiResponse, AuthUser, BusinessProfile, TenantContext } from '@/types/api';
import { tokenStorage } from '@/utils/secureStorage';

export interface LoginPayload {
  account: string;
  username: string;
  password: string;
}

export type LoginResult =
  | {
      mfa_required: true;
      mfa_challenge_token: string;
      expires_in: number;
    }
  | {
      mfa_required: false;
      access_token: string;
      token_type: 'Bearer';
      expires_in: number;
      refresh_token: string;
      user: AuthUser;
      business: BusinessProfile;
    };

export interface MfaVerifyResult {
  access_token: string;
  token_type: 'Bearer';
  expires_in: number;
  refresh_token: string;
  user: AuthUser;
  business: BusinessProfile;
}

export interface MeResult {
  user: AuthUser;
  business: BusinessProfile;
  tenant: TenantContext;
}

function unwrap<T>(res: ApiResponse<T>): T {
  if (!res.success || res.data === null) {
    throw new ApiClientError(400, res.error ?? { code: 'UNKNOWN', message: 'Request failed.' });
  }
  return res.data;
}

export async function loginApi(payload: LoginPayload): Promise<LoginResult> {
  const deviceId = await tokenStorage.getOrCreateDeviceId();
  const deviceName = `DM3 Exec (${Platform.OS})`;

  const { data } = await apiClient.post<ApiResponse<LoginResult>>('/auth/login', {
    ...payload,
    device_id: deviceId,
    device_name: deviceName,
  });
  return unwrap(data);
}

export async function verifyMfaApi(
  mfaChallengeToken: string,
  code: string,
): Promise<MfaVerifyResult> {
  const { data } = await apiClient.post<ApiResponse<MfaVerifyResult>>('/auth/mfa/verify', {
    mfa_challenge_token: mfaChallengeToken,
    code,
  });
  return unwrap(data);
}

export async function fetchMeApi(): Promise<MeResult> {
  const { data } = await apiClient.get<ApiResponse<MeResult>>('/auth/me');
  return unwrap(data);
}

export async function logoutApi(allDevices = false): Promise<void> {
  await unregisterDeviceTokenApi();
  const refreshToken = await tokenStorage.getRefreshToken();
  try {
    await apiClient.post('/auth/logout', {
      refresh_token: refreshToken ?? '',
      all_devices: allDevices,
    });
  } catch {
    // Always clear local credentials even if network call fails
  }
}
