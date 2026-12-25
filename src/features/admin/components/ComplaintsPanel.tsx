import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { fetchComplaints } from '@/api/admin';
import { colors, radius, spacing, typography } from '@/theme/tokens';

export function ComplaintsPanel() {
  const [status, setStatus] = useState<'all' | 'open' | 'resolved'>('all');
  const [page, setPage] = useState(1);

  const query = useQuery({
    queryKey: ['admin', 'complaints', status, page],
    queryFn: () => fetchComplaints({ status, page, limit: 15 }),
  });

  return (
    <View style={styles.wrap}>
      {query.data ? (
        <View style={styles.summaryRow}>
          <View style={styles.pill}>
            <Text style={styles.pillVal}>{query.data.summary.total}</Text>
            <Text style={styles.pillLbl}>Total</Text>
          </View>
          <View style={styles.pill}>
            <Text style={[styles.pillVal, { color: colors.danger }]}>
              {query.data.summary.open}
            </Text>
            <Text style={styles.pillLbl}>Open</Text>
          </View>
          <View style={styles.pill}>
            <Text style={[styles.pillVal, { color: colors.success }]}>
              {query.data.summary.resolved}
            </Text>
            <Text style={styles.pillLbl}>Resolved</Text>
          </View>
        </View>
      ) : null}

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Complaints Oversight</Text>
        <View style={styles.chipRow}>
          {(['all', 'open', 'resolved'] as const).map((st) => {
            const active = status === st;
            return (
              <Pressable
                key={st}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => {
                  setStatus(st);
                  setPage(1);
                }}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {st.toUpperCase()}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {query.isLoading ? (
          <ActivityIndicator color={colors.primary} style={{ paddingVertical: spacing.lg }} />
        ) : query.data && query.data.items.length > 0 ? (
          <>
            {query.data.items.map((item) => (
              <View key={`${item.barcode}-${item.datetime_received}`} style={styles.row}>
                <View style={styles.rowTop}>
                  <Text style={styles.barcode}>#{item.barcode}</Text>
                  <View
                    style={[
                      styles.badge,
                      {
                        backgroundColor: item.is_resolved
                          ? colors.successSoft
                          : colors.dangerSoft,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.badgeText,
                        { color: item.is_resolved ? colors.success : colors.danger },
                      ]}
                    >
                      {item.status}
                    </Text>
                  </View>
                </View>
                {item.description ? (
                  <Text style={styles.desc} numberOfLines={3}>
                    {item.description}
                  </Text>
                ) : null}
                {item.admin_action ? (
                  <Text style={styles.actionNote} numberOfLines={2}>
                    Action: {item.admin_action}
                  </Text>
                ) : null}
                <Text style={styles.meta}>
                  Patient: {item.patient_initials} · Received: {item.datetime_received ?? '—'}
                </Text>
              </View>
            ))}

            {query.data.meta.total_pages > 1 ? (
              <View style={styles.pagination}>
                <Pressable
                  style={[styles.pageBtn, page <= 1 && styles.disabled]}
                  disabled={page <= 1}
                  onPress={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <Text style={styles.pageBtnText}>Previous</Text>
                </Pressable>
                <Text style={styles.pageInfo}>
                  Page {query.data.meta.page} of {query.data.meta.total_pages}
                </Text>
                <Pressable
                  style={[styles.pageBtn, page >= query.data.meta.total_pages && styles.disabled]}
                  disabled={page >= query.data.meta.total_pages}
                  onPress={() => setPage((p) => p + 1)}
                >
                  <Text style={styles.pageBtnText}>Next</Text>
                </Pressable>
              </View>
            ) : null}
          </>
        ) : (
          <Text style={styles.empty}>No complaints found for this filter.</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.md },
  summaryRow: { flexDirection: 'row', gap: spacing.sm },
  pill: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  pillVal: { fontSize: 20, fontWeight: '700', color: colors.textPrimary },
  pillLbl: { ...typography.caption, color: colors.textSecondary },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  sectionTitle: { ...typography.heading, fontSize: 16, color: colors.textPrimary },
  chipRow: { flexDirection: 'row', gap: spacing.sm },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceMuted,
  },
  chipActive: { backgroundColor: colors.primary },
  chipText: { fontSize: 11, fontWeight: '700', color: colors.textSecondary },
  chipTextActive: { color: '#FFFFFF' },
  row: {
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.surfaceMuted,
    gap: 4,
  },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  barcode: { ...typography.body, fontWeight: '700', color: colors.textPrimary },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.full },
  badgeText: { fontSize: 11, fontWeight: '700' },
  desc: { ...typography.body, fontSize: 14, color: colors.textPrimary },
  actionNote: { ...typography.caption, color: colors.primaryDark, fontWeight: '600' },
  meta: { fontSize: 11, color: colors.textMuted },
  empty: { ...typography.body, color: colors.textMuted, textAlign: 'center', paddingVertical: spacing.md },
  pagination: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: spacing.sm },
  pageBtn: { paddingHorizontal: spacing.md, paddingVertical: 6, borderRadius: radius.md, backgroundColor: colors.surfaceMuted },
  disabled: { opacity: 0.4 },
  pageBtnText: { ...typography.caption, color: colors.textPrimary, fontWeight: '600' },
  pageInfo: { ...typography.caption, color: colors.textSecondary },
});
