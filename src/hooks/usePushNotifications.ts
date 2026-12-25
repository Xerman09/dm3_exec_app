import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import { registerDeviceTokenApi } from '@/api/notifications';
import { useAuthStore } from '@/store/authStore';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

/**
 * Registers device push token when authenticated and handles secure deep-linking
 * when an executive taps a zero-PHI push notification.
 */
export function usePushNotifications() {
  const router = useRouter();
  const status = useAuthStore((s) => s.status);

  // Register Expo Push Token post-login
  useEffect(() => {
    if (status !== 'authenticated' || Platform.OS === 'web') {
      return;
    }

    let cancelled = false;

    async function register() {
      try {
        const { status: existing } = await Notifications.getPermissionsAsync();
        let finalStatus = existing;
        if (existing !== 'granted') {
          const requested = await Notifications.requestPermissionsAsync();
          finalStatus = requested.status;
        }
        if (finalStatus !== 'granted' || cancelled) {
          return;
        }

        if (Platform.OS === 'android') {
          await Notifications.setNotificationChannelAsync('exec-alerts', {
            name: 'Executive Alerts',
            importance: AndroidImportance.DEFAULT,
          });
        }

        const tokenData = await Notifications.getExpoPushTokenAsync();
        if (!cancelled && tokenData.data) {
          await registerDeviceTokenApi(tokenData.data);
        }
      } catch {
        // Push token registration is best-effort in simulators/dev environments
      }
    }

    void register();
    return () => {
      cancelled = true;
    };
  }, [status]);

  // Deep-link on notification tap (protected by PrivacyShield / auth gate)
  useEffect(() => {
    if (status !== 'authenticated') {
      return;
    }

    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      const route = response.notification.request.content.data?.route;
      if (route === 'operations') router.push('/(tabs)/operations');
      else if (route === 'billing') router.push('/(tabs)/billing');
      else if (route === 'reports') router.push('/(tabs)/reports');
      else if (route === 'more') router.push('/(tabs)/more');
      else router.push('/(tabs)');
    });

    return () => sub.remove();
  }, [status, router]);
}
