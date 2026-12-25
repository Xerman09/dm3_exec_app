import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { fetchMeApi } from '@/api/auth';
import { OfflineBanner } from '@/components/OfflineBanner';
import { PrivacyShield } from '@/components/PrivacyShield';
import { usePushNotifications } from '@/hooks/usePushNotifications';
import { useAuthStore } from '@/store/authStore';
import { tokenStorage } from '@/utils/secureStorage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 60_000,
      gcTime: 5 * 60_000,
    },
  },
});

function AuthNavigationGate() {
  const router = useRouter();
  const segments = useSegments();

  const status = useAuthStore((s) => s.status);
  const setSession = useAuthStore((s) => s.setSession);
  const setBootstrappingComplete = useAuthStore((s) => s.setBootstrappingComplete);
  const loadSecurityPrefs = useAuthStore((s) => s.loadSecurityPrefs);
  const clearSession = useAuthStore((s) => s.clearSession);

  usePushNotifications();

  // Hydrate existing secure session on cold start
  useEffect(() => {
    let active = true;

    async function bootstrap() {
      await loadSecurityPrefs();
      const accessToken = await tokenStorage.getAccessToken();
      const refreshToken = await tokenStorage.getRefreshToken();

      if (!accessToken && !refreshToken) {
        if (active) setBootstrappingComplete('unauthenticated');
        return;
      }

      try {
        const me = await fetchMeApi();
        if (active) {
          await setSession({ user: me.user, business: me.business });
        }
      } catch {
        if (active) {
          await clearSession();
        }
      }
    }

    void bootstrap();
    return () => {
      active = false;
    };
  }, [clearSession, loadSecurityPrefs, setBootstrappingComplete, setSession]);

  // Clear React Query cache whenever user logs out (HIPAA zero-residual PHI rule)
  useEffect(() => {
    if (status === 'unauthenticated') {
      queryClient.clear();
    }
  }, [status]);

  // Redirect based on auth state
  useEffect(() => {
    if (status === 'bootstrapping') return;

    const segs = segments as string[];
    const inAuthGroup = segs[0] === '(auth)';

    if (status === 'unauthenticated') {
      if (!inAuthGroup || segs[1] !== 'login') {
        router.replace('/(auth)/login');
      }
    } else if (status === 'mfa_required') {
      if (!inAuthGroup || segs[1] !== 'mfa') {
        router.replace('/(auth)/mfa');
      }
    } else if (status === 'authenticated') {
      if (inAuthGroup || segs.length === 0) {
        router.replace('/(tabs)');
      }
    }
  }, [status, segments, router]);

  return (
    <PrivacyShield>
      <OfflineBanner />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
      </Stack>
    </PrivacyShield>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <StatusBar style="light" />
        <AuthNavigationGate />
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
