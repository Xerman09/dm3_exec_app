import { useCallback, useEffect, useRef } from 'react';
import { AppState, type AppStateStatus } from 'react-native';

import { useAuthStore } from '@/store/authStore';

/**
 * HIPAA Idle Session Timeout Hook
 * Tracks last touch activity and elapsed background duration, locking the app when exceeded.
 */
export function useIdleTimeout() {
  const status = useAuthStore((s) => s.status);
  const isLocked = useAuthStore((s) => s.isLocked);
  const idleTimeoutMinutes = useAuthStore((s) => s.idleTimeoutMinutes);
  const biometricEnabled = useAuthStore((s) => s.biometricEnabled);
  const lockApp = useAuthStore((s) => s.lockApp);

  const lastActivityRef = useRef<number>(0);
  const backgroundAtRef = useRef<number | null>(null);

  const recordActivity = useCallback(() => {
    lastActivityRef.current = Date.now();
  }, []);

  useEffect(() => {
    if (status !== 'authenticated' || isLocked) {
      return;
    }

    lastActivityRef.current = Date.now();
    const timeoutMs = idleTimeoutMinutes * 60 * 1000;

    const interval = setInterval(() => {
      if (Date.now() - lastActivityRef.current >= timeoutMs) {
        lockApp();
      }
    }, 15_000);

    const sub = AppState.addEventListener('change', (nextState: AppStateStatus) => {
      if (nextState === 'background' || nextState === 'inactive') {
        backgroundAtRef.current = Date.now();
      } else if (nextState === 'active') {
        const bgAt = backgroundAtRef.current;
        backgroundAtRef.current = null;

        if (biometricEnabled) {
          lockApp();
          return;
        }
        if (bgAt && Date.now() - bgAt >= timeoutMs) {
          lockApp();
        }
      }
    });

    return () => {
      clearInterval(interval);
      sub.remove();
    };
  }, [status, isLocked, idleTimeoutMinutes, biometricEnabled, lockApp]);

  return { recordActivity };
}
