import { create } from 'zustand';

import { env } from '@/config/env';
import type { AuthUser, BusinessProfile } from '@/types/api';
import { tokenStorage } from '@/utils/secureStorage';

export type AuthStatus = 'bootstrapping' | 'unauthenticated' | 'mfa_required' | 'authenticated';

interface AuthState {
  status: AuthStatus;
  user: AuthUser | null;
  business: BusinessProfile | null;
  mfaChallengeToken: string | null;
  isLocked: boolean;
  biometricEnabled: boolean;
  idleTimeoutMinutes: number;

  setBootstrappingComplete: (status: Exclude<AuthStatus, 'bootstrapping'>) => void;
  setMfaChallenge: (challengeToken: string) => void;
  setSession: (payload: {
    user: AuthUser;
    business: BusinessProfile;
    accessToken?: string;
    refreshToken?: string;
  }) => Promise<void>;
  lockApp: () => void;
  unlockApp: () => void;
  setBiometricEnabled: (enabled: boolean) => Promise<void>;
  loadSecurityPrefs: () => Promise<void>;
  clearSession: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  status: 'bootstrapping',
  user: null,
  business: null,
  mfaChallengeToken: null,
  isLocked: false,
  biometricEnabled: false,
  idleTimeoutMinutes: env.idleTimeoutMinutes,

  setBootstrappingComplete: (status) => set({ status }),

  setMfaChallenge: (challengeToken) =>
    set({
      status: 'mfa_required',
      mfaChallengeToken: challengeToken,
      isLocked: false,
    }),

  setSession: async ({ user, business, accessToken, refreshToken }) => {
    if (accessToken && refreshToken) {
      await tokenStorage.saveTokens(accessToken, refreshToken);
    }
    set({
      status: 'authenticated',
      user,
      business,
      mfaChallengeToken: null,
      isLocked: false,
    });
  },

  lockApp: () =>
    set((state) => (state.status === 'authenticated' ? { isLocked: true } : state)),

  unlockApp: () => set({ isLocked: false }),

  setBiometricEnabled: async (enabled) => {
    await tokenStorage.setBiometricEnabled(enabled);
    set({ biometricEnabled: enabled });
  },

  loadSecurityPrefs: async () => {
    const biometricEnabled = await tokenStorage.getBiometricEnabled();
    set({ biometricEnabled });
  },

  clearSession: async () => {
    await tokenStorage.clearTokens();
    set({
      status: 'unauthenticated',
      user: null,
      business: null,
      mfaChallengeToken: null,
      isLocked: false,
    });
  },
}));
