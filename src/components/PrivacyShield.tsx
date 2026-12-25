import { Ionicons } from '@expo/vector-icons';
import { usePreventScreenCapture } from 'expo-screen-capture';
import { type ReactNode, useEffect, useState } from 'react';
import { AppState, type AppStateStatus, Pressable, StyleSheet, Text, View } from 'react-native';

import { logoutApi } from '@/api/auth';
import { useBiometrics } from '@/hooks/useBiometrics';
import { useIdleTimeout } from '@/hooks/useIdleTimeout';
import { useAuthStore } from '@/store/authStore';
import { colors, radius, spacing, typography } from '@/theme/tokens';

interface PrivacyShieldProps {
  children: ReactNode;
}

function AuthenticatedScreenGuard() {
  usePreventScreenCapture();
  return null;
}

/**
 * HIPAA Privacy Shield & Session Lock Wrapper
 * - Blocks screenshots while authenticated (expo-screen-capture)
 * - Masks app content when backgrounded/inactive (protects OS app-switcher previews)
 * - Displays Biometric / Device PIN unlock screen when locked by idle timeout or background lock
 */
export function PrivacyShield({ children }: PrivacyShieldProps) {
  const status = useAuthStore((s) => s.status);
  const isLocked = useAuthStore((s) => s.isLocked);
  const user = useAuthStore((s) => s.user);
  const business = useAuthStore((s) => s.business);
  const unlockApp = useAuthStore((s) => s.unlockApp);
  const clearSession = useAuthStore((s) => s.clearSession);

  const { authenticate } = useBiometrics();
  const { recordActivity } = useIdleTimeout();

  const [isAppInactive, setIsAppInactive] = useState(false);
  const [unlockError, setUnlockError] = useState<string | null>(null);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (nextState: AppStateStatus) => {
      setIsAppInactive(nextState !== 'active');
    });
    return () => sub.remove();
  }, []);

  const handleUnlock = async () => {
    setUnlockError(null);
    const ok = await authenticate('Authenticate to unlock DM3 Exec');
    if (ok) {
      recordActivity();
      unlockApp();
    } else {
      setUnlockError('Authentication cancelled or failed. Try again or sign out.');
    }
  };

  const handleSignOut = async () => {
    await logoutApi(false);
    await clearSession();
  };

  const showOverlay = status === 'authenticated' && (isAppInactive || isLocked);

  return (
    <View style={styles.root} onTouchStart={recordActivity}>
      {status === 'authenticated' ? <AuthenticatedScreenGuard /> : null}
      {children}

      {showOverlay ? (
        <View style={styles.overlay}>
          <View style={styles.card}>
            <View style={styles.iconCircle}>
              <Ionicons name="shield-checkmark" size={34} color={colors.primary} />
            </View>
            <Text style={styles.title}>DM3 Exec Protected</Text>
            <Text style={styles.subtitle}>
              {business ? `${business.name} (#${business.acc_no})` : 'Session Locked'}
            </Text>
            {user ? (
              <Text style={styles.userHint}>Signed in as {user.username}</Text>
            ) : null}

            {isLocked && !isAppInactive ? (
              <View style={styles.actions}>
                {unlockError ? <Text style={styles.errorText}>{unlockError}</Text> : null}
                <Pressable style={styles.primaryBtn} onPress={handleUnlock}>
                  <Ionicons name="finger-print" size={20} color="#FFFFFF" />
                  <Text style={styles.primaryBtnText}>Unlock Session</Text>
                </Pressable>
                <Pressable style={styles.secondaryBtn} onPress={handleSignOut}>
                  <Text style={styles.secondaryBtnText}>Sign Out</Text>
                </Pressable>
              </View>
            ) : null}
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: '#0F172A',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
    zIndex: 999,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: radius.full,
    backgroundColor: colors.primarySoft,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  title: {
    ...typography.heading,
    color: colors.textPrimary,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  userHint: {
    ...typography.caption,
    color: colors.textMuted,
  },
  actions: {
    width: '100%',
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  errorText: {
    ...typography.caption,
    color: colors.danger,
    textAlign: 'center',
  },
  primaryBtn: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.sm,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  secondaryBtn: {
    borderRadius: radius.md,
    paddingVertical: 12,
    alignItems: 'center',
  },
  secondaryBtnText: {
    color: colors.textSecondary,
    fontSize: 14,
    fontWeight: '600',
  },
});
