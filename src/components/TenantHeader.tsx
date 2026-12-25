import { Ionicons } from '@expo/vector-icons';
import { Image, StyleSheet, Text, View } from 'react-native';

import { useAuthStore } from '@/store/authStore';
import { colors, radius, spacing, typography } from '@/theme/tokens';

interface TenantHeaderProps {
  title: string;
  subtitle?: string;
}

/**
 * Executive Dark-Slate Tenant Context Header
 * Displays the DM3 Exec mark, active clinic name + acc_no pill, and role badge.
 */
export function TenantHeader({ title, subtitle }: TenantHeaderProps) {
  const business = useAuthStore((s) => s.business);
  const user = useAuthStore((s) => s.user);

  return (
    <View style={styles.wrapper}>
      <View style={styles.inner}>
        <View style={styles.topRow}>
          <View style={styles.brandRow}>
            <Image
              source={require('../../assets/dm3-exec-logo.png')}
              style={styles.miniLogo}
              accessibilityLabel="DM3 Exec"
            />
            <View style={styles.tenantPill}>
              <Ionicons name="business" size={12} color={colors.primaryLight} />
              <Text style={styles.tenantText} numberOfLines={1}>
                {business?.name ?? 'DM3 Clinic'} · #{business?.acc_no ?? '—'}
              </Text>
            </View>
          </View>
          <View style={styles.rolePill}>
            <Text style={styles.roleText}>{(user?.role ?? 'admin').toUpperCase()}</Text>
          </View>
        </View>

        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      <View style={styles.accentBar} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: colors.navy,
  },
  inner: {
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    gap: 4,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: 6,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexShrink: 1,
  },
  miniLogo: {
    width: 26,
    height: 26,
    borderRadius: 7,
  },
  tenantPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.navyElevated,
    borderWidth: 1,
    borderColor: colors.navyBorder,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.full,
    flexShrink: 1,
  },
  tenantText: {
    ...typography.caption,
    color: '#E2E8F0',
    fontWeight: '600',
  },
  rolePill: {
    backgroundColor: 'rgba(20, 184, 166, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(20, 184, 166, 0.35)',
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  roleText: {
    fontSize: 10,
    letterSpacing: 0.5,
    color: colors.primaryLight,
    fontWeight: '700',
  },
  title: {
    ...typography.title,
    color: '#FFFFFF',
  },
  subtitle: {
    ...typography.caption,
    color: colors.navyMuted,
  },
  accentBar: {
    height: 3,
    backgroundColor: colors.primaryLight,
    opacity: 0.85,
  },
});
