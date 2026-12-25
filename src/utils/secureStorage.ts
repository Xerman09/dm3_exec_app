import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const KEYS = {
  ACCESS_TOKEN: 'dm3_exec_access_token',
  REFRESH_TOKEN: 'dm3_exec_refresh_token',
  DEVICE_ID: 'dm3_exec_device_id',
  BIOMETRIC_ENABLED: 'dm3_exec_biometric_enabled',
} as const;

// In-memory fallback for web preview only (never uses localStorage for HIPAA tokens)
const memoryFallback = new Map<string, string>();

async function setItem(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    memoryFallback.set(key, value);
    return;
  }
  await SecureStore.setItemAsync(key, value, {
    keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
}

async function getItem(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    return memoryFallback.get(key) ?? null;
  }
  return SecureStore.getItemAsync(key);
}

async function deleteItem(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    memoryFallback.delete(key);
    return;
  }
  await SecureStore.deleteItemAsync(key);
}

export const tokenStorage = {
  async saveTokens(accessToken: string, refreshToken: string): Promise<void> {
    await Promise.all([
      setItem(KEYS.ACCESS_TOKEN, accessToken),
      setItem(KEYS.REFRESH_TOKEN, refreshToken),
    ]);
  },

  async getAccessToken(): Promise<string | null> {
    return getItem(KEYS.ACCESS_TOKEN);
  },

  async getRefreshToken(): Promise<string | null> {
    return getItem(KEYS.REFRESH_TOKEN);
  },

  async clearTokens(): Promise<void> {
    await Promise.all([deleteItem(KEYS.ACCESS_TOKEN), deleteItem(KEYS.REFRESH_TOKEN)]);
  },

  async getOrCreateDeviceId(): Promise<string> {
    const existing = await getItem(KEYS.DEVICE_ID);
    if (existing) {
      return existing;
    }
    const generated = `dm3-${Platform.OS}-${Date.now().toString(36)}-${Math.random()
      .toString(36)
      .slice(2, 10)}`;
    await setItem(KEYS.DEVICE_ID, generated);
    return generated;
  },

  async getBiometricEnabled(): Promise<boolean> {
    const val = await getItem(KEYS.BIOMETRIC_ENABLED);
    return val === 'true';
  },

  async setBiometricEnabled(enabled: boolean): Promise<void> {
    await setItem(KEYS.BIOMETRIC_ENABLED, enabled ? 'true' : 'false');
  },
};
