import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '@/theme/tokens';

interface BarRow {
  label: string;
  count: number;
}

interface HorizontalBarListProps {
  title: string;
  items: BarRow[];
  barColor?: string;
  emptyMessage?: string;
}

export function HorizontalBarList({
  title,
  items,
  barColor = colors.primary,
  emptyMessage = 'No data available for this period.',
}: HorizontalBarListProps) {
  const maxVal = Math.max(1, ...items.map((i) => i.count));

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      {items.length === 0 ? (
        <Text style={styles.empty}>{emptyMessage}</Text>
      ) : (
        <View style={styles.list}>
          {items.map((item) => {
            const pct = Math.max(4, Math.round((item.count / maxVal) * 100));
            return (
              <View key={item.label} style={styles.row}>
                <View style={styles.rowHeader}>
                  <Text style={styles.rowLabel} numberOfLines={1}>
                    {item.label}
                  </Text>
                  <Text style={styles.rowCount}>{item.count.toLocaleString()}</Text>
                </View>
                <View style={styles.track}>
                  <View style={[styles.fill, { width: `${pct}%`, backgroundColor: barColor }]} />
                </View>
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  title: {
    ...typography.heading,
    fontSize: 16,
    color: colors.textPrimary,
  },
  empty: {
    ...typography.body,
    color: colors.textMuted,
  },
  list: {
    gap: spacing.sm,
  },
  row: {
    gap: 4,
  },
  rowHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  rowLabel: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: '600',
    flex: 1,
  },
  rowCount: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '700',
  },
  track: {
    height: 8,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radius.full,
  },
});
