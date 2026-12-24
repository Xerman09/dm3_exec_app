import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { env } from '@/config/env';
import { colors, radius, spacing, typography } from '@/theme/tokens';

export default function IndexScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{env.appEnv.toUpperCase()}</Text>
        </View>
        <Text style={styles.title}>DM3 Exec</Text>
        <Text style={styles.subtitle}>
          Executive mobile dashboard for DM3 business owners and clinic administrators.
        </Text>
        <View style={styles.metaBox}>
          <Text style={styles.metaLabel}>API Endpoint</Text>
          <Text style={styles.metaValue} numberOfLines={2}>
            {env.apiBaseUrl}
          </Text>
          <Text style={[styles.metaLabel, { marginTop: spacing.sm }]}>HIPAA Idle Timeout</Text>
          <Text style={styles.metaValue}>{env.idleTimeoutMinutes} minutes</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    padding: spacing.xl,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    gap: spacing.md,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primarySoft,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
  },
  badgeText: {
    ...typography.caption,
    color: colors.primaryDark,
    fontWeight: '700',
  },
  title: {
    ...typography.title,
    color: colors.textPrimary,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
  },
  metaBox: {
    marginTop: spacing.sm,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  metaLabel: {
    ...typography.caption,
    color: colors.textMuted,
    textTransform: 'uppercase',
  },
  metaValue: {
    ...typography.body,
    color: colors.textPrimary,
    fontWeight: '600',
    marginTop: 2,
  },
});
