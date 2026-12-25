import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '@/theme/tokens';

interface SeriesPoint {
  key: string;
  label: string;
  billed: number;
}

interface BillingChartCardProps {
  title: string;
  totalBilled: number;
  series: SeriesPoint[];
}

export function BillingChartCard({ title, totalBilled, series }: BillingChartCardProps) {
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const maxVal = Math.max(1, ...series.map((s) => s.billed));
  const selected = series.find((s) => s.key === selectedKey) ?? null;

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>
            {selected
              ? `${selected.label}: ${selected.billed.toLocaleString()} billed`
              : `Tap any bar to inspect · Total: ${totalBilled.toLocaleString()}`}
          </Text>
        </View>
      </View>

      <View style={styles.chartRow}>
        {series.map((pt) => {
          const heightPct = Math.max(6, Math.round((pt.billed / maxVal) * 100));
          const isSelected = pt.key === selectedKey;
          return (
            <Pressable
              key={pt.key}
              style={styles.barCol}
              onPress={() => setSelectedKey(isSelected ? null : pt.key)}
            >
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.barFill,
                    {
                      height: `${heightPct}%`,
                      backgroundColor: isSelected
                        ? colors.primaryDark
                        : pt.billed > 0
                          ? colors.primary
                          : colors.border,
                    },
                  ]}
                />
              </View>
              <Text
                style={[styles.barLabel, isSelected && styles.barLabelActive]}
                numberOfLines={1}
              >
                {pt.label}
              </Text>
            </Pressable>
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
  subtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  chartRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 136,
    gap: 4,
    paddingTop: spacing.xs,
  },
  barCol: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 6,
  },
  barTrack: {
    width: '75%',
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
    fontSize: 10,
    fontWeight: '500',
    color: colors.textMuted,
  },
  barLabelActive: {
    color: colors.primaryDark,
    fontWeight: '700',
  },
});
