import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  fetchOperationsBarcodeNotes,
  fetchOperationsDeliveries,
  fetchOperationsSwo,
} from '@/api/operations';
import { TenantHeader } from '@/components/TenantHeader';
import { colors, radius, spacing, typography } from '@/theme/tokens';

type OpsSegment = 'deliveries' | 'swo' | 'notes';
type DeliveryFilter = 'all' | 'pending' | 'delivered' | 'missing_signature';
type SwoFilter = 'unsigned' | 'overdue' | 'signed' | 'all';

export default function OperationsTab() {
  const [segment, setSegment] = useState<OpsSegment>('deliveries');
  const [deliveryFilter, setDeliveryFilter] = useState<DeliveryFilter>('pending');
  const [swoFilter, setSwoFilter] = useState<SwoFilter>('unsigned');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const trimmedSearch = search.trim() || undefined;

  const deliveriesQuery = useQuery({
    queryKey: ['ops', 'deliveries', deliveryFilter, trimmedSearch, page],
    queryFn: () =>
      fetchOperationsDeliveries({ status: deliveryFilter, search: trimmedSearch, page, limit: 15 }),
    enabled: segment === 'deliveries',
  });

  const swoQuery = useQuery({
    queryKey: ['ops', 'swo', swoFilter, trimmedSearch, page],
    queryFn: () =>
      fetchOperationsSwo({ status: swoFilter, search: trimmedSearch, page, limit: 15 }),
    enabled: segment === 'swo',
  });

  const notesQuery = useQuery({
    queryKey: ['ops', 'notes', trimmedSearch, page],
    queryFn: () => fetchOperationsBarcodeNotes({ search: trimmedSearch, page, limit: 15 }),
    enabled: segment === 'notes',
  });

  const activeQuery =
    segment === 'deliveries' ? deliveriesQuery : segment === 'swo' ? swoQuery : notesQuery;

  const handleSegmentChange = (next: OpsSegment) => {
    setSegment(next);
    setSearch('');
    setPage(1);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <TenantHeader
        title="Operations Oversight"
        subtitle="Deliveries, SWO compliance, and barcode notes"
      />

      <ScrollView
        style={{ flex: 1, backgroundColor: colors.background }}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={activeQuery.isRefetching}
            onRefresh={() => void activeQuery.refetch()}
            tintColor={colors.primary}
          />
        }
      >
        {/* Top Segment Switcher */}
        <View style={styles.segmented}>
          {(
            [
              { key: 'deliveries', label: 'Deliveries' },
              { key: 'swo', label: 'SWO Orders' },
              { key: 'notes', label: 'Notes' },
            ] as const
          ).map((tab) => {
            const active = segment === tab.key;
            return (
              <Pressable
                key={tab.key}
                style={[styles.segBtn, active && styles.segBtnActive]}
                onPress={() => handleSegmentChange(tab.key)}
              >
                <Text style={[styles.segText, active && styles.segTextActive]}>{tab.label}</Text>
              </Pressable>
            );
          })}
        </View>

        {/* Summary Strip */}
        {segment === 'deliveries' && deliveriesQuery.data ? (
          <View style={styles.summaryRow}>
            <View style={styles.summaryPill}>
              <Text style={[styles.summaryVal, { color: colors.warning }]}>
                {deliveriesQuery.data.summary.pending}
              </Text>
              <Text style={styles.summaryLbl}>Pending</Text>
            </View>
            <View style={styles.summaryPill}>
              <Text style={[styles.summaryVal, { color: colors.success }]}>
                {deliveriesQuery.data.summary.delivered}
              </Text>
              <Text style={styles.summaryLbl}>Delivered</Text>
            </View>
            <View style={styles.summaryPill}>
              <Text style={[styles.summaryVal, { color: colors.danger }]}>
                {deliveriesQuery.data.summary.missing_signature}
              </Text>
              <Text style={styles.summaryLbl}>No Sig</Text>
            </View>
          </View>
        ) : null}

        {segment === 'swo' && swoQuery.data ? (
          <View style={styles.summaryRow}>
            <View style={styles.summaryPill}>
              <Text style={[styles.summaryVal, { color: colors.warning }]}>
                {swoQuery.data.summary.unsigned}
              </Text>
              <Text style={styles.summaryLbl}>Unsigned</Text>
            </View>
            <View style={styles.summaryPill}>
              <Text style={[styles.summaryVal, { color: colors.danger }]}>
                {swoQuery.data.summary.overdue_7d}
              </Text>
              <Text style={styles.summaryLbl}>7d+ Overdue</Text>
            </View>
            <View style={styles.summaryPill}>
              <Text style={[styles.summaryVal, { color: colors.success }]}>
                {swoQuery.data.summary.signed}
              </Text>
              <Text style={styles.summaryLbl}>Signed</Text>
            </View>
          </View>
        ) : null}

        {segment === 'notes' && notesQuery.data ? (
          <View style={styles.summaryRow}>
            <View style={styles.summaryPill}>
              <Text style={[styles.summaryVal, { color: colors.primary }]}>
                {notesQuery.data.summary.total_notes_30d}
              </Text>
              <Text style={styles.summaryLbl}>Notes (30d)</Text>
            </View>
            <View style={styles.summaryPill}>
              <Text style={[styles.summaryVal, { color: colors.info }]}>
                {notesQuery.data.summary.unique_barcodes_30d}
              </Text>
              <Text style={styles.summaryLbl}>Orders Flagged</Text>
            </View>
          </View>
        ) : null}

        {/* Filter Chips */}
        {segment === 'deliveries' ? (
          <ScrollView
            horizontal
            style={styles.chipScroll}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipRow}
          >
            {(
              [
                { key: 'pending', label: 'Pending' },
                { key: 'missing_signature', label: 'Missing Sig' },
                { key: 'delivered', label: 'Delivered' },
                { key: 'all', label: 'All' },
              ] as const
            ).map((f) => {
              const active = deliveryFilter === f.key;
              return (
                <Pressable
                  key={f.key}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => {
                    setDeliveryFilter(f.key);
                    setPage(1);
                  }}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{f.label}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
        ) : null}

        {segment === 'swo' ? (
          <ScrollView
            horizontal
            style={styles.chipScroll}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipRow}
          >
            {(
              [
                { key: 'unsigned', label: 'Unsigned' },
                { key: 'overdue', label: 'Overdue 7d+' },
                { key: 'signed', label: 'Signed' },
                { key: 'all', label: 'All' },
              ] as const
            ).map((f) => {
              const active = swoFilter === f.key;
              return (
                <Pressable
                  key={f.key}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => {
                    setSwoFilter(f.key);
                    setPage(1);
                  }}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{f.label}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
        ) : null}

        {/* Search Input */}
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={18} color={colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder={
              segment === 'deliveries'
                ? 'Search barcode, route, or driver...'
                : segment === 'swo'
                  ? 'Search SWO barcode, type, or author...'
                  : 'Search barcode or note text...'
            }
            placeholderTextColor={colors.textMuted}
            value={search}
            onChangeText={(val) => {
              setSearch(val);
              setPage(1);
            }}
            autoCapitalize="none"
          />
        </View>

        {/* Content List */}
        {activeQuery.isLoading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loadingText}>Loading operations data…</Text>
          </View>
        ) : activeQuery.isError ? (
          <View style={styles.errorCard}>
            <Text style={styles.errorText}>
              {activeQuery.error instanceof Error
                ? activeQuery.error.message
                : 'Unable to load operations data.'}
            </Text>
            <Pressable style={styles.retryBtn} onPress={() => void activeQuery.refetch()}>
              <Text style={styles.retryText}>Retry</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.listCard}>
            {segment === 'deliveries' && deliveriesQuery.data ? (
              deliveriesQuery.data.items.length > 0 ? (
                deliveriesQuery.data.items.map((item) => {
                  const isDelivered = item.status === 'DELIVERED';
                  return (
                    <View key={item.barcode} style={styles.itemRow}>
                      <View style={styles.itemTop}>
                        <Text style={styles.barcode}>#{item.barcode}</Text>
                        <View style={styles.badgeGroup}>
                          <View
                            style={[
                              styles.badge,
                              {
                                backgroundColor: isDelivered
                                  ? colors.successSoft
                                  : colors.warningSoft,
                              },
                            ]}
                          >
                            <Text
                              style={[
                                styles.badgeText,
                                { color: isDelivered ? colors.success : colors.warning },
                              ]}
                            >
                              {item.status}
                            </Text>
                          </View>
                          {isDelivered ? (
                            <View
                              style={[
                                styles.badge,
                                {
                                  backgroundColor: item.has_signature
                                    ? colors.infoSoft
                                    : colors.dangerSoft,
                                },
                              ]}
                            >
                              <Text
                                style={[
                                  styles.badgeText,
                                  { color: item.has_signature ? colors.info : colors.danger },
                                ]}
                              >
                                {item.has_signature ? 'SIGNED' : 'NO SIG'}
                              </Text>
                            </View>
                          ) : null}
                        </View>
                      </View>
                      <Text style={styles.metaText}>
                        Patient: {item.patient_initials}
                        {item.route ? ` · Route: ${item.route}` : ''}
                        {item.delivered_by ? ` · Driver: ${item.delivered_by}` : ''}
                      </Text>
                      <Text style={styles.dateText}>
                        Created: {item.created_date ?? '—'}
                        {item.deliver_date ? ` · Delivered: ${item.deliver_date}` : ''}
                      </Text>
                    </View>
                  );
                })
              ) : (
                <Text style={styles.emptyText}>No deliveries match the current filter.</Text>
              )
            ) : null}

            {segment === 'swo' && swoQuery.data ? (
              swoQuery.data.items.length > 0 ? (
                swoQuery.data.items.map((item) => {
                  const isSigned = item.status === 'SIGNED';
                  const isOverdue = !isSigned && item.days_pending >= 7;
                  return (
                    <View key={`${item.barcode}-${item.created_date}`} style={styles.itemRow}>
                      <View style={styles.itemTop}>
                        <Text style={styles.barcode}>SWO #{item.barcode}</Text>
                        <View style={styles.badgeGroup}>
                          {!isSigned ? (
                            <View
                              style={[
                                styles.badge,
                                {
                                  backgroundColor: isOverdue
                                    ? colors.dangerSoft
                                    : colors.warningSoft,
                                },
                              ]}
                            >
                              <Text
                                style={[
                                  styles.badgeText,
                                  { color: isOverdue ? colors.danger : colors.warning },
                                ]}
                              >
                                {item.days_pending}d pending
                              </Text>
                            </View>
                          ) : null}
                          <View
                            style={[
                              styles.badge,
                              {
                                backgroundColor: isSigned
                                  ? colors.successSoft
                                  : colors.surfaceMuted,
                              },
                            ]}
                          >
                            <Text
                              style={[
                                styles.badgeText,
                                { color: isSigned ? colors.success : colors.textSecondary },
                              ]}
                            >
                              {item.status}
                            </Text>
                          </View>
                        </View>
                      </View>
                      <Text style={styles.metaText}>
                        Patient: {item.patient_initials}
                        {item.type ? ` · Type: ${item.type}` : ''}
                        {item.created_by ? ` · By: ${item.created_by}` : ''}
                      </Text>
                      <Text style={styles.dateText}>Created: {item.created_date ?? '—'}</Text>
                    </View>
                  );
                })
              ) : (
                <Text style={styles.emptyText}>No SWO orders match the current filter.</Text>
              )
            ) : null}

            {segment === 'notes' && notesQuery.data ? (
              notesQuery.data.items.length > 0 ? (
                notesQuery.data.items.map((item) => (
                  <View key={item.id} style={styles.itemRow}>
                    <View style={styles.itemTop}>
                      <Text style={styles.barcode}>#{item.barcode}</Text>
                      <View style={[styles.badge, { backgroundColor: colors.infoSoft }]}>
                        <Text style={[styles.badgeText, { color: colors.info }]}>
                          {item.status_label}
                        </Text>
                      </View>
                    </View>
                    {item.notes ? (
                      <Text style={styles.noteBody} numberOfLines={3}>
                        {item.notes}
                      </Text>
                    ) : null}
                    <Text style={styles.dateText}>
                      Patient: {item.patient_initials} · {item.author_username} ·{' '}
                      {item.created_at ?? '—'}
                    </Text>
                  </View>
                ))
              ) : (
                <Text style={styles.emptyText}>No barcode status notes found.</Text>
              )
            ) : null}

            {/* Pagination */}
            {activeQuery.data && activeQuery.data.meta.total_pages > 1 ? (
              <View style={styles.paginationRow}>
                <Pressable
                  style={[styles.pageBtn, page <= 1 && styles.pageBtnDisabled]}
                  disabled={page <= 1}
                  onPress={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <Text style={styles.pageBtnText}>Previous</Text>
                </Pressable>
                <Text style={styles.pageInfo}>
                  Page {activeQuery.data.meta.page} of {activeQuery.data.meta.total_pages}
                </Text>
                <Pressable
                  style={[
                    styles.pageBtn,
                    page >= activeQuery.data.meta.total_pages && styles.pageBtnDisabled,
                  ]}
                  disabled={page >= activeQuery.data.meta.total_pages}
                  onPress={() => setPage((p) => p + 1)}
                >
                  <Text style={styles.pageBtnText}>Next</Text>
                </Pressable>
              </View>
            ) : null}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.xxl,
    backgroundColor: colors.background,
    flexGrow: 1,
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
  },
  segmented: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
    padding: 4,
  },
  segBtn: {
    flex: 1,
    paddingVertical: 9,
    alignItems: 'center',
    borderRadius: radius.sm,
  },
  segBtnActive: {
    backgroundColor: colors.surface,
  },
  segText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  segTextActive: {
    color: colors.primaryDark,
    fontWeight: '700',
  },
  summaryRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  summaryPill: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.md,
    alignItems: 'center',
    gap: 2,
  },
  summaryVal: {
    fontSize: 20,
    fontWeight: '700',
  },
  summaryLbl: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  chipScroll: {
    flexGrow: 0,
    flexShrink: 0,
  },
  chipRow: {
    gap: spacing.sm,
    alignItems: 'center',
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: 9,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: colors.textPrimary,
  },
  centerBox: {
    paddingVertical: spacing.xxl,
    alignItems: 'center',
    gap: spacing.sm,
  },
  loadingText: {
    ...typography.body,
    color: colors.textSecondary,
  },
  errorCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.dangerSoft,
    padding: spacing.lg,
    alignItems: 'center',
    gap: spacing.sm,
  },
  errorText: {
    ...typography.body,
    color: colors.danger,
    textAlign: 'center',
  },
  retryBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: 8,
    borderRadius: radius.md,
  },
  retryText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  listCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  itemRow: {
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceMuted,
    gap: 4,
  },
  itemTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  barcode: {
    ...typography.body,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  badgeGroup: {
    flexDirection: 'row',
    gap: 6,
  },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  metaText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  noteBody: {
    ...typography.body,
    fontSize: 14,
    color: colors.textPrimary,
  },
  dateText: {
    fontSize: 11,
    color: colors.textMuted,
  },
  emptyText: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
    paddingVertical: spacing.xl,
  },
  paginationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  pageBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
  },
  pageBtnDisabled: {
    opacity: 0.4,
  },
  pageBtnText: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  pageInfo: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});
