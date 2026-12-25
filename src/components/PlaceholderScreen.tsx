import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TenantHeader } from '@/components/TenantHeader';
import { colors, radius, spacing, typography } from '@/theme/tokens';

interface PlaceholderScreenProps {
  title: string;
  subtitle: string;
  phaseLabel: string;
  icon: keyof typeof Ionicons.glyphMap;
  description: string;
}

export function PlaceholderScreen({
  title,
  subtitle,
  phaseLabel,
  icon,
  description,
}: PlaceholderScreenProps) {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <TenantHeader title={title} subtitle={subtitle} />
      <View style={styles.body}>
        <View style={styles.card}>
          <View style={styles.iconBox}>
            <Ionicons name={icon} size={30} color={colors.primary} />
          </View>
          <View style={styles.phaseBadge}>
            <Text style={styles.phaseBadgeText}>{phaseLabel}</Text>
          </View>
          <Text style={styles.cardTitle}>{title}</Text>
          <Text style={styles.cardDesc}>{description}</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  body: {
    flex: 1,
    padding: spacing.lg,
    justifyContent: 'center',
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
  },
  iconBox: {
    width: 56,
    height: 56,
    borderRadius: radius.full,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  phaseBadge: {
    backgroundColor: colors.infoSoft,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  phaseBadgeText: {
    ...typography.caption,
    color: colors.info,
    fontWeight: '700',
  },
  cardTitle: {
    ...typography.heading,
    color: colors.textPrimary,
  },
  cardDesc: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
