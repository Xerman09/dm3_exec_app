import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, shadows, spacing, typography } from '@/theme/tokens';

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
    <View style={[styles.card, shadows.card]}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>7-Day Delivery Activity</Text>
          <Text style={styles.sub}>Daily order volume</Text>
        </View>
        <View style={styles.totalPill}>
          <Text style={styles.totalText}>{totalWeek.toLocaleString()} orders</Text>
        </View>
      </View>

      <View style={styles.chartRow}>
        {points.map((pt) => {
          const heightPct = Math.max(10, Math.round((pt.count / maxCount) * 100));
          const isPeak = pt.count > 0 && pt.count === maxCount;
          return (
            <View key={pt.date} style={styles.barCol}>
              <Text style={[styles.barCount, isPeak && styles.barCountPeak]}>{pt.count}</Text>
              <View style={styles.barContainer}>
                <View
                  style={[
                    styles.barFill,
                    {
                      height: `${heightPct}%`,
                      backgroundColor: isPeak
                        ? colors.primaryLight
                        : pt.count > 0
                          ? colors.primary
                          : colors.border,
                    },
                  ]}
                />
              </View>
              <Text style={[styles.barLabel, isPeak && styles.barLabelPeak]}>{pt.label}</Text>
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
    color: colors.textPrimary,
  },
  sub: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: 2,
  },
  totalPill: {
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radius.full,
  },
  totalText: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: '700',
  },
  chartRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 132,
    gap: spacing.xs,
    paddingTop: spacing.xs,
  },
  barCol: {
    flex: 1,
    alignItems: 'center',
    height: '100%',
    justifyContent: 'flex-end',
    gap: 5,
  },
  barCount: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  barCountPeak: {
    color: colors.primaryDark,
    fontWeight: '800',
  },
  barContainer: {
    width: '62%',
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
  barLabelPeak: {
    color: colors.primaryDark,
    fontWeight: '700',
  },
});
