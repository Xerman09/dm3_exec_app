import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { useAuthStore } from '@/store/authStore';
import { colors, radius, spacing, typography } from '@/theme/tokens';

interface TenantHeaderProps {
  title: string;
  subtitle?: string;
}

/**
 * Persistent Tenant Context Header
 * Always displays the authenticated business name and acc_no so executives
 * have unmistakable visibility of their isolated tenant scope.
 */
export function TenantHeader({ title, subtitle }: TenantHeaderProps) {
  const business = useAuthStore((s) => s.business);
  const user = useAuthStore((s) => s.user);

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View style={styles.tenantPill}>
          <Ionicons name="business-outline" size={14} color={colors.primaryDark} />
          <Text style={styles.tenantText} numberOfLines={1}>
            {business?.name ?? 'DM3 Clinic'} · ACC #{business?.acc_no ?? '—'}
          </Text>
        </View>
        <View style={styles.rolePill}>
          <Text style={styles.roleText}>{(user?.role ?? 'admin').toUpperCase()}</Text>
        </View>
      </View>

      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    gap: 4,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: 4,
  },
  tenantPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primarySoft,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.full,
    flexShrink: 1,
  },
  tenantText: {
    ...typography.caption,
    color: colors.primaryDark,
    fontWeight: '600',
  },
  rolePill: {
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  roleText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '700',
  },
  title: {
    ...typography.title,
    color: colors.textPrimary,
  },
  subtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});
