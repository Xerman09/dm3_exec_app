import { Ionicons } from '@expo/vector-icons';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { useAuthStore } from '@/store/authStore';
import { colors, radius, shadows, spacing } from '@/theme/tokens';

interface TenantHeaderProps {
  title: string;
  subtitle?: string;
}

/**
 * Executive Dark-Slate Tenant Context Header
 * Displays framed DM3 Exec emblem, active clinic identity, role badge, quick-lock,
 * and refined page title typography.
 */
export function TenantHeader({ title, subtitle }: TenantHeaderProps) {
  const business = useAuthStore((s) => s.business);
  const user = useAuthStore((s) => s.user);
  const lockApp = useAuthStore((s) => s.lockApp);

  return (
    <View style={styles.outer}>
      <View style={[styles.surface, shadows.elevated]}>
        <View style={styles.inner}>
          {/* Top Brand & Tenant Identity Bar */}
          <View style={styles.topRow}>
            <View style={styles.brandGroup}>
              <View style={styles.logoFrame}>
                <Image
                  source={require('../../assets/dm3-exec-logo.png')}
                  style={styles.logoImg}
                  accessibilityLabel="DM3 Exec"
                />
              </View>
              <View style={styles.tenantMeta}>
                <Text style={styles.tenantName} numberOfLines={1}>
                  {business?.name ?? 'DM3 Clinic'}
                </Text>
                <View style={styles.accountRow}>
                  <View style={styles.liveDot} />
                  <Text style={styles.accountText}>Account #{business?.acc_no ?? '—'}</Text>
                </View>
              </View>
            </View>

            <View style={styles.rightControls}>
              <View style={styles.rolePill}>
                <Text style={styles.roleText}>{(user?.role ?? 'admin').toUpperCase()}</Text>
              </View>
              <Pressable
                style={({ pressed }) => [styles.lockBtn, pressed && { opacity: 0.7 }]}
                onPress={lockApp}
                hitSlop={8}
                accessibilityLabel="Lock session"
              >
                <Ionicons name="lock-closed-outline" size={16} color="#CBD5E1" />
              </Pressable>
            </View>
          </View>

          <View style={styles.divider} />

          {/* Screen Title & Subtitle */}
          <View style={styles.titleBlock}>
            <Text style={styles.title}>{title}</Text>
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    backgroundColor: colors.background,
  },
  surface: {
    backgroundColor: colors.navy,
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
  },
  inner: {
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    gap: spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  brandGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
  },
  logoFrame: {
    padding: 2,
    borderRadius: 11,
    backgroundColor: 'rgba(20, 184, 166, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(20, 184, 166, 0.35)',
  },
  logoImg: {
    width: 32,
    height: 32,
    borderRadius: 8,
  },
  tenantMeta: {
    flex: 1,
    gap: 1,
  },
  tenantName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#F8FAFC',
    letterSpacing: -0.1,
  },
  accountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: radius.full,
    backgroundColor: colors.primaryLight,
  },
  accountText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.navyMuted,
  },
  rightControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  rolePill: {
    backgroundColor: 'rgba(20, 184, 166, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(20, 184, 166, 0.32)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  roleText: {
    fontSize: 10,
    letterSpacing: 0.6,
    color: colors.primaryLight,
    fontWeight: '700',
  },
  lockBtn: {
    width: 32,
    height: 32,
    borderRadius: radius.md,
    backgroundColor: colors.navyElevated,
    borderWidth: 1,
    borderColor: colors.navyBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(148, 163, 184, 0.16)',
  },
  titleBlock: {
    gap: 3,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 13,
    fontWeight: '400',
    color: colors.navyMuted,
    lineHeight: 18,
  },
});
