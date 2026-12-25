import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing } from '@/theme/tokens';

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
        <Text style={styles.title}>7-Day Delivery Volume</Text>
        <Text style={styles.totalText}>{totalWeek.toLocaleString()} orders</Text>
      </View>

      <View style={styles.chartRow}>
        {points.map((pt) => {
          const heightPct = pt.count > 0 ? Math.max(10, Math.round((pt.count / maxCount) * 100)) : 4;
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
                        ? colors.primary
                        : pt.count > 0
                          ? '#27272A'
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
    alignItems: 'baseline',
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    letterSpacing: -0.2,
  },
  totalText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  chartRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 116,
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
    fontWeight: '500',
    color: colors.textMuted,
    fontVariant: ['tabular-nums'],
  },
  barCountPeak: {
    color: colors.textPrimary,
    fontWeight: '700',
  },
  barContainer: {
    width: '56%',
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: colors.surfaceMuted,
    borderRadius: 4,
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: 4,
  },
  barLabel: {
    fontSize: 11,
    color: colors.textMuted,
  },
  barLabelPeak: {
    color: colors.textPrimary,
    fontWeight: '700',
  },
});
