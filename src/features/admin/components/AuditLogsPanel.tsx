import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { fetchAuditLogs } from '@/api/admin';
import { colors, radius, spacing, typography } from '@/theme/tokens';

const ACTIONS = ['', 'LOGIN_SUCCESS', 'LOGIN_FAILURE', 'UPDATE', 'VIEW', 'LOGOUT'] as const;

export function AuditLogsPanel() {
  const [action, setAction] = useState<string>('');
  const [page, setPage] = useState(1);

  const query = useQuery({
    queryKey: ['admin', 'audit-logs', action, page],
    queryFn: () => fetchAuditLogs({ action: action || undefined, page, limit: 20 }),
  });

  return (
    <View style={styles.card}>
      <Text style={styles.sectionTitle}>HIPAA Security Audit Trail</Text>

      <ScrollView
        horizontal
        style={styles.chipScroll}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipRow}
      >
        {ACTIONS.map((a) => {
          const active = action === a;
          return (
            <Pressable
              key={a || 'ALL'}
              style={[styles.chip, active && styles.chipActive]}
              onPress={() => {
                setAction(a);
                setPage(1);
              }}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {a === '' ? 'ALL' : a}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {query.isLoading ? (
        <ActivityIndicator color={colors.primary} style={{ paddingVertical: spacing.lg }} />
      ) : query.data && query.data.items.length > 0 ? (
        <>
          {query.data.items.map((log) => {
            const isFailure = log.action_type === 'LOGIN_FAILURE';
            return (
              <View key={log.id} style={styles.row}>
                <View style={styles.rowTop}>
                  <View
                    style={[
                      styles.badge,
                      { backgroundColor: isFailure ? colors.dangerSoft : colors.infoSoft },
                    ]}
                  >
                    <Text
                      style={[
                        styles.badgeText,
                        { color: isFailure ? colors.danger : colors.info },
                      ]}
                    >
                      {log.action_type}
                    </Text>
                  </View>
                  <Text style={styles.timeText}>{log.created_at ?? '—'}</Text>
                </View>
                <Text style={styles.desc} numberOfLines={2}>
                  {log.description}
                </Text>
                <Text style={styles.meta}>
                  {log.username} ({log.user_role}) · IP {log.ip_address}
                </Text>
              </View>
            );
          })}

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
        <Text style={styles.empty}>No audit log entries found.</Text>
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
  sectionTitle: { ...typography.heading, fontSize: 16, color: colors.textPrimary },
  chipScroll: { flexGrow: 0, flexShrink: 0 },
  chipRow: { gap: spacing.sm, alignItems: 'center' },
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
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.full },
  badgeText: { fontSize: 10, fontWeight: '700' },
  timeText: { fontSize: 11, color: colors.textMuted },
  desc: { ...typography.body, fontSize: 13, color: colors.textPrimary },
  meta: { fontSize: 11, color: colors.textSecondary },
  empty: { ...typography.body, color: colors.textMuted, textAlign: 'center', paddingVertical: spacing.md },
  pagination: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: spacing.sm },
  pageBtn: { paddingHorizontal: spacing.md, paddingVertical: 6, borderRadius: radius.md, backgroundColor: colors.surfaceMuted },
  disabled: { opacity: 0.4 },
  pageBtnText: { ...typography.caption, color: colors.textPrimary, fontWeight: '600' },
  pageInfo: { ...typography.caption, color: colors.textSecondary },
});
