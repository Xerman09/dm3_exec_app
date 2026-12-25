import { Ionicons } from '@expo/vector-icons';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { useAuthStore } from '@/store/authStore';
import { colors, radius, spacing } from '@/theme/tokens';

interface TenantHeaderProps {
  title: string;
  subtitle?: string;
}

/**
 * Simple, Minimal Executive Header
 * Compact single-row layout: Logo + Title + subtle clinic badge, with a clean lock icon on the right.
 */
export function TenantHeader({ title }: TenantHeaderProps) {
  const business = useAuthStore((s) => s.business);
  const lockApp = useAuthStore((s) => s.lockApp);

  return (
    <View style={styles.wrapper}>
      <View style={styles.inner}>
        <View style={styles.left}>
          <Image
            source={require('../../assets/dm3-exec-logo.png')}
            style={styles.logo}
            accessibilityLabel="DM3 Exec"
          />
          <View style={styles.textWrap}>
            <Text style={styles.title} numberOfLines={1}>
              {title}
            </Text>
            <Text style={styles.meta} numberOfLines={1}>
              {business?.name ?? 'DM3'} · #{business?.acc_no ?? '—'}
            </Text>
          </View>
        </View>

        <Pressable
          style={({ pressed }) => [styles.lockBtn, pressed && { opacity: 0.6 }]}
          onPress={lockApp}
          hitSlop={8}
          accessibilityLabel="Lock session"
        >
          <Ionicons name="lock-closed-outline" size={18} color={colors.textSecondary} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  inner: {
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: 12,
    gap: spacing.md,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  logo: {
    width: 34,
    height: 34,
    borderRadius: 9,
  },
  textWrap: {
    flex: 1,
    gap: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: -0.3,
  },
  meta: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textMuted,
  },
  lockBtn: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
