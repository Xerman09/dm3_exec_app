import { Ionicons } from '@expo/vector-icons';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { useAuthStore } from '@/store/authStore';
import { colors, spacing } from '@/theme/tokens';

interface TenantHeaderProps {
  title: string;
  subtitle?: string;
}

/**
 * Minimal Editorial Top Bar
 * Hairline border, crisp typography, quiet tenant identifier, bare lock action.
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
              {business?.name ?? 'DM3'} / #{business?.acc_no ?? '—'}
            </Text>
          </View>
        </View>

        <Pressable
          style={({ pressed }) => [styles.lockBtn, pressed && { opacity: 0.5 }]}
          onPress={lockApp}
          hitSlop={10}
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
    maxWidth: 740,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: 11,
    gap: spacing.md,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  logo: {
    width: 30,
    height: 30,
    borderRadius: 7,
  },
  textWrap: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: -0.3,
  },
  meta: {
    fontSize: 11,
    fontWeight: '500',
    color: colors.textMuted,
    marginTop: 1,
  },
  lockBtn: {
    padding: 6,
  },
});
