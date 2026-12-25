import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, shadows, spacing, typography } from '@/theme/tokens';

interface KpiCardProps {
  label: string;
  value: string | number;
  subtitle?: string;
  icon: keyof typeof Ionicons.glyphMap;
  accentColor?: string;
  softBg?: string;
  onPress?: () => void;
}

export function KpiCard({
  label,
  value,
  subtitle,
  icon,
  accentColor = colors.primary,
  softBg = colors.primarySoft,
  onPress,
}: KpiCardProps) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        shadows.card,
        pressed && onPress && styles.cardPressed,
      ]}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={[styles.topAccent, { backgroundColor: accentColor }]} />
      <View style={styles.inner}>
        <View style={styles.topRow}>
          <View style={[styles.iconWrap, { backgroundColor: softBg }]}>
            <Ionicons name={icon} size={18} color={accentColor} />
          </View>
          {onPress ? (
            <Ionicons name="arrow-forward" size={14} color={colors.textMuted} />
          ) : null}
        </View>
        <Text style={styles.value}>{value}</Text>
        <Text style={styles.label} numberOfLines={1}>
          {label}
        </Text>
        {subtitle ? (
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: '46%',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  cardPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },
  topAccent: {
    height: 3,
    width: '100%',
  },
  inner: {
    padding: spacing.md,
    gap: 4,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: {
    ...typography.kpiValue,
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  label: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 11,
    color: colors.textMuted,
  },
});
