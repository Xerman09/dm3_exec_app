import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, shadows, spacing, typography } from '@/theme/tokens';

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
    <View style={[styles.card, shadows.card]}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>SWO Compliance Status</Text>
          <Text style={styles.sub}>{total.toLocaleString()} total orders in range</Text>
        </View>
        <View style={styles.ratePill}>
          <Text style={styles.rateBadge}>{total > 0 ? `${signedPct}% Signed` : 'No SWOs'}</Text>
        </View>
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
          <Text style={styles.legendText}>Signed ({signed.toLocaleString()})</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: colors.warning }]} />
          <Text style={styles.legendText}>
            Unsigned ({unsigned.toLocaleString()} · {total > 0 ? `${unsignedPct}%` : '0%'})
          </Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: colors.info }]} />
          <Text style={styles.legendText}>
            Others ({others.toLocaleString()} · {total > 0 ? `${othersPct}%` : '0%'})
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
    gap: spacing.sm,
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
  ratePill: {
    backgroundColor: colors.primarySoft,
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radius.full,
  },
  rateBadge: {
    ...typography.caption,
    color: colors.primaryDark,
    fontWeight: '700',
  },
  barTrack: {
    flexDirection: 'row',
    height: 14,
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
    width: 9,
    height: 9,
    borderRadius: radius.full,
  },
  legendText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
  },
});
