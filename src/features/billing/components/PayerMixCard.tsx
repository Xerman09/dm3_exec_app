import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '@/theme/tokens';

interface PayerItem {
  label: 'Medicaid' | 'Medicare' | 'Other';
  count: number;
}

const PAYER_COLORS: Record<PayerItem['label'], string> = {
  Medicaid: colors.primary,
  Medicare: colors.info,
  Other: colors.warning,
};

export function PayerMixCard({ items }: { items: PayerItem[] }) {
  const total = items.reduce((sum, i) => sum + i.count, 0);

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Billed Payer Mix</Text>
        <Text style={styles.total}>{total.toLocaleString()} claims</Text>
      </View>

      <View style={styles.barTrack}>
        {total > 0 ? (
          items.map((item) =>
            item.count > 0 ? (
              <View
                key={item.label}
                style={[
                  styles.barSeg,
                  { flex: item.count, backgroundColor: PAYER_COLORS[item.label] },
                ]}
              />
            ) : null,
          )
        ) : (
          <View style={[styles.barSeg, { flex: 1, backgroundColor: colors.border }]} />
        )}
      </View>

      <View style={styles.legendRow}>
        {items.map((item) => {
          const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
          return (
            <View key={item.label} style={styles.legendItem}>
              <View style={[styles.dot, { backgroundColor: PAYER_COLORS[item.label] }]} />
              <Text style={styles.legendText}>
                {item.label}: {item.count} ({pct}%)
              </Text>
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
  total: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  barTrack: {
    flexDirection: 'row',
    height: 12,
    borderRadius: radius.full,
    overflow: 'hidden',
    backgroundColor: colors.surfaceMuted,
    gap: 2,
  },
  barSeg: {
    height: '100%',
  },
  legendRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: radius.full,
  },
  legendText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});
