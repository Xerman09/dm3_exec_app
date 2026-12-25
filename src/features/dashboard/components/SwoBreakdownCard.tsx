import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing } from '@/theme/tokens';

interface SwoBreakdownCardProps {
  signed: number;
  unsigned: number;
  others: number;
  total: number;
}

export function SwoBreakdownCard({ signed, unsigned, others, total }: SwoBreakdownCardProps) {
  const safeTotal = total > 0 ? total : 1;
  const signedPct = Math.round((signed / safeTotal) * 100);
  const unsignedPct = Math.round((unsigned / safeTotal) * 100);
  const othersPct = Math.max(0, 100 - signedPct - unsignedPct);

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>SWO Compliance</Text>
        <Text style={styles.rateText}>
          {total > 0 ? `${signedPct}% signed` : 'No orders'}
        </Text>
      </View>

      <View style={styles.barTrack}>
        {total > 0 ? (
          <>
            {signed > 0 ? (
              <View style={[styles.barSeg, { flex: signed, backgroundColor: colors.primary }]} />
            ) : null}
            {unsigned > 0 ? (
              <View style={[styles.barSeg, { flex: unsigned, backgroundColor: colors.warning }]} />
            ) : null}
            {others > 0 ? (
              <View style={[styles.barSeg, { flex: others, backgroundColor: '#A3A39E' }]} />
            ) : null}
          </>
        ) : (
          <View style={[styles.barSeg, { flex: 1, backgroundColor: colors.border }]} />
        )}
      </View>

      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: colors.primary }]} />
          <Text style={styles.legendText}>Signed {signed.toLocaleString()}</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: colors.warning }]} />
          <Text style={styles.legendText}>
            Unsigned {unsigned.toLocaleString()} ({total > 0 ? `${unsignedPct}%` : '0%'})
          </Text>
        </View>
        {others > 0 ? (
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: '#A3A39E' }]} />
            <Text style={styles.legendText}>
              Other {others.toLocaleString()} ({othersPct}%)
            </Text>
          </View>
        ) : null}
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
  rateText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  barTrack: {
    flexDirection: 'row',
    height: 6,
    borderRadius: 3,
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
    width: 6,
    height: 6,
    borderRadius: radius.full,
  },
  legendText: {
    fontSize: 12,
    color: colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
});
