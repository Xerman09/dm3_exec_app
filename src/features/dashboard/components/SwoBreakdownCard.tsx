import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '@/theme/tokens';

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
        <Text style={styles.title}>SWO Compliance Status</Text>
        <Text style={styles.rateBadge}>{total > 0 ? `${signedPct}% Signed` : 'No SWOs'}</Text>
      </View>

      <View style={styles.barTrack}>
        {total > 0 ? (
          <>
            {signed > 0 ? (
              <View style={[styles.barSeg, { flex: signed, backgroundColor: colors.success }]} />
            ) : null}
            {unsigned > 0 ? (
              <View style={[styles.barSeg, { flex: unsigned, backgroundColor: colors.warning }]} />
            ) : null}
            {others > 0 ? (
              <View style={[styles.barSeg, { flex: others, backgroundColor: colors.info }]} />
            ) : null}
          </>
        ) : (
          <View style={[styles.barSeg, { flex: 1, backgroundColor: colors.border }]} />
        )}
      </View>

      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: colors.success }]} />
          <Text style={styles.legendText}>Signed ({signed})</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: colors.warning }]} />
          <Text style={styles.legendText}>
            Unsigned ({unsigned} · {total > 0 ? `${unsignedPct}%` : '0%'})
          </Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: colors.info }]} />
          <Text style={styles.legendText}>
            Others ({others} · {total > 0 ? `${othersPct}%` : '0%'})
          </Text>
        </View>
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
  rateBadge: {
    ...typography.caption,
    color: colors.primaryDark,
    backgroundColor: colors.primarySoft,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.full,
    fontWeight: '700',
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
