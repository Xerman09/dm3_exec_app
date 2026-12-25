import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '@/theme/tokens';

interface TrendPoint {
  date: string;
  label: string;
  count: number;
}

interface ActivityTrendCardProps {
  points: TrendPoint[];
}

export function ActivityTrendCard({ points }: ActivityTrendCardProps) {
  const maxCount = Math.max(1, ...points.map((p) => p.count));
  const totalWeek = points.reduce((sum, p) => sum + p.count, 0);

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>7-Day Delivery Activity</Text>
        <Text style={styles.totalText}>{totalWeek} orders</Text>
      </View>

      <View style={styles.chartRow}>
        {points.map((pt) => {
          const heightPct = Math.max(8, Math.round((pt.count / maxCount) * 100));
          return (
            <View key={pt.date} style={styles.barCol}>
              <Text style={styles.barCount}>{pt.count}</Text>
              <View style={styles.barContainer}>
                <View
                  style={[
                    styles.barFill,
                    {
                      height: `${heightPct}%`,
                      backgroundColor: pt.count > 0 ? colors.primary : colors.border,
                    },
                  ]}
                />
              </View>
              <Text style={styles.barLabel}>{pt.label}</Text>
            </View>
          );
        })}
      </View>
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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    ...typography.heading,
    fontSize: 16,
    color: colors.textPrimary,
  },
  totalText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  chartRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 120,
    gap: spacing.xs,
    paddingTop: spacing.xs,
  },
  barCol: {
    flex: 1,
    alignItems: 'center',
    height: '100%',
    justifyContent: 'flex-end',
    gap: 4,
  },
  barCount: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  barContainer: {
    width: '65%',
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.sm,
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: radius.sm,
  },
  barLabel: {
    ...typography.caption,
    color: colors.textMuted,
  },
});
