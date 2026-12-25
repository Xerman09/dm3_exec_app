import * as LocalAuthentication from 'expo-local-authentication';
import { useCallback, useEffect, useState } from 'react';
import { Platform } from 'react-native';

export function useBiometrics() {
  const [isAvailable, setIsAvailable] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function check() {
      if (Platform.OS === 'web') {
        if (mounted) setIsAvailable(false);
        return;
      }
      const [hasHardware, isEnrolled] = await Promise.all([
        LocalAuthentication.hasHardwareAsync(),
        LocalAuthentication.isEnrolledAsync(),
      ]);
      if (mounted) {
        setIsAvailable(hasHardware && isEnrolled);
      }
    }
    void check();
    return () => {
      mounted = false;
    };
  }, []);

  const authenticate = useCallback(async (promptMessage = 'Unlock DM3 Exec'): Promise<boolean> => {
    if (Platform.OS === 'web') {
      return true;
    }
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage,
      fallbackLabel: 'Use Device Passcode',
      cancelLabel: 'Cancel',
      disableDeviceFallback: false,
    });
    return result.success;
  }, []);

  return { isAvailable, authenticate };
}
