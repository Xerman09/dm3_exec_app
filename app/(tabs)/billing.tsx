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
  fetchBillingList,
  fetchBillingOverview,
  fetchBillingReport,
} from '@/api/billing';
import { TenantHeader } from '@/components/TenantHeader';
import { BillingChartCard } from '@/features/billing/components/BillingChartCard';
import { PayerMixCard } from '@/features/billing/components/PayerMixCard';
import { KpiCard } from '@/features/dashboard/components/KpiCard';
import { colors, radius, spacing, typography } from '@/theme/tokens';
import { formatCompactNumber } from '@/utils/formatters';

function getCurrentYm(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

function shiftMonth(ym: string, delta: number): string {
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function formatMonthLabel(ym: string): string {
  const [y, m] = ym.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export default function BillingTab() {
  const [mode, setMode] = useState<'month' | 'year'>('month');
  const [month, setMonth] = useState<string>(getCurrentYm);
  const [year, setYear] = useState<string>(() => String(new Date().getFullYear()));
  const [listStatus, setListStatus] = useState<'all' | 'billed' | 'unbilled'>('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const overviewQuery = useQuery({
    queryKey: ['billing', 'overview', mode, month, year],
    queryFn: () => fetchBillingOverview({ mode, month, year }),
  });

  const reportQuery = useQuery({
    queryKey: ['billing', 'reports', mode === 'year' ? 'yearly' : 'monthly', month, year],
    queryFn: () =>
      fetchBillingReport({
        period: mode === 'year' ? 'yearly' : 'monthly',
        month,
        year,
      }),
  });

  const listQuery = useQuery({
    queryKey: ['billing', 'list', listStatus, search.trim(), page],
    queryFn: () =>
      fetchBillingList({
        status: listStatus,
        search: search.trim() || undefined,
        page,
        limit: 15,
      }),
  });

  const isRefreshing =
    overviewQuery.isRefetching || reportQuery.isRefetching || listQuery.isRefetching;

  const handleRefresh = () => {
    void Promise.all([overviewQuery.refetch(), reportQuery.refetch(), listQuery.refetch()]);
  };

  const handleStepPeriod = (delta: number) => {
    if (mode === 'month') {
      setMonth((prev) => shiftMonth(prev, delta));
    } else {
      setYear((prev) => String(Number(prev) + delta));
    }
  };

  const overview = overviewQuery.data;
  const report = reportQuery.data;
  const listData = listQuery.data;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <TenantHeader title="Billing & Financials" subtitle="Monthly & yearly billing analytics" />

      <ScrollView
        style={{ flex: 1, backgroundColor: colors.background }}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
          />
        }
      >
        {/* Mode Toggle + Period Stepper */}
        <View style={styles.controlsCard}>
          <View style={styles.segmented}>
            <Pressable
              style={[styles.segBtn, mode === 'month' && styles.segBtnActive]}
              onPress={() => setMode('month')}
            >
              <Text style={[styles.segText, mode === 'month' && styles.segTextActive]}>Monthly</Text>
            </Pressable>
            <Pressable
              style={[styles.segBtn, mode === 'year' && styles.segBtnActive]}
              onPress={() => setMode('year')}
            >
              <Text style={[styles.segText, mode === 'year' && styles.segTextActive]}>Yearly</Text>
            </Pressable>
          </View>

          <View style={styles.stepperRow}>
            <Pressable style={styles.stepBtn} onPress={() => handleStepPeriod(-1)} hitSlop={8}>
              <Ionicons name="chevron-back" size={20} color={colors.textPrimary} />
            </Pressable>
            <Text style={styles.periodLabel}>
              {mode === 'month' ? formatMonthLabel(month) : `Calendar Year ${year}`}
            </Text>
            <Pressable style={styles.stepBtn} onPress={() => handleStepPeriod(1)} hitSlop={8}>
              <Ionicons name="chevron-forward" size={20} color={colors.textPrimary} />
            </Pressable>
          </View>
        </View>

        {/* Overview KPIs */}
        {overviewQuery.isLoading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loadingText}>Loading billing analytics…</Text>
          </View>
        ) : overviewQuery.isError ? (
          <View style={styles.errorCard}>
            <Text style={styles.errorText}>
              {overviewQuery.error instanceof Error
                ? overviewQuery.error.message
                : 'Unable to load billing data.'}
            </Text>
            <Pressable style={styles.retryBtn} onPress={handleRefresh}>
              <Text style={styles.retryText}>Retry</Text>
            </Pressable>
          </View>
        ) : overview ? (
          <>
            <View style={styles.kpiGrid}>
              <KpiCard
                label="Billed Claims"
                value={formatCompactNumber(overview.kpis.billed_in_range)}
                subtitle={`${overview.kpis.avg_per_billing_day}/day avg`}
                icon="checkmark-circle-outline"
                accentColor={colors.success}
                softBg={colors.successSoft}
              />
              <KpiCard
                label="Unbilled Delivered"
                value={formatCompactNumber(overview.kpis.delivered_unbilled)}
                subtitle={`of ${overview.kpis.delivered_total} delivered`}
                icon="time-outline"
                accentColor={colors.warning}
                softBg={colors.warningSoft}
              />
              <KpiCard
                label="Completion Rate"
                value={`${overview.kpis.billing_rate_pct}%`}
                subtitle="Delivered → Billed"
                icon="trending-up-outline"
                accentColor={colors.primary}
                softBg={colors.primarySoft}
              />
              <KpiCard
                label="Patients Billed"
                value={formatCompactNumber(overview.kpis.unique_patients_billed)}
                subtitle={`${overview.kpis.billing_days} active days`}
                icon="people-outline"
                accentColor={colors.info}
                softBg={colors.infoSoft}
              />
            </View>

            {report ? (
              <BillingChartCard
                title={mode === 'year' ? `${year} Monthly Billed Volume` : `${formatMonthLabel(month)} Billed Volume`}
                totalBilled={report.total_billed}
                series={report.series}
              />
            ) : null}

            <PayerMixCard items={overview.payer_breakdown} />
          </>
        ) : null}

        {/* Billing Breakdown List */}
        <View style={styles.listCard}>
          <Text style={styles.sectionTitle}>Billing Breakdown</Text>

          <View style={styles.filterRow}>
            {(['all', 'billed', 'unbilled'] as const).map((st) => {
              const active = listStatus === st;
              return (
                <Pressable
                  key={st}
                  style={[styles.filterChip, active && styles.filterChipActive]}
                  onPress={() => {
                    setListStatus(st);
                    setPage(1);
                  }}
                >
                  <Text style={[styles.filterChipText, active && styles.filterChipTextActive]}>
                    {st === 'all' ? 'All' : st === 'billed' ? 'Billed' : 'Pending'}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.searchBox}>
            <Ionicons name="search-outline" size={18} color={colors.textMuted} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search by barcode..."
              placeholderTextColor={colors.textMuted}
              value={search}
              onChangeText={(val) => {
                setSearch(val);
                setPage(1);
              }}
              autoCapitalize="none"
            />
          </View>

          {listQuery.isLoading ? (
            <ActivityIndicator color={colors.primary} style={{ paddingVertical: spacing.lg }} />
          ) : listData && listData.items.length > 0 ? (
            <>
              {listData.items.map((item) => {
                const isBilled = item.billing_status === 'BILLED';
                return (
                  <View key={item.barcode} style={styles.listRow}>
                    <View style={styles.listRowLeft}>
                      <Text style={styles.barcodeText}>#{item.barcode}</Text>
                      <Text style={styles.listMeta}>
                        Patient: {item.patient_initials} · Delivered: {item.deliver_date ?? '—'}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.statusBadge,
                        { backgroundColor: isBilled ? colors.successSoft : colors.warningSoft },
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusBadgeText,
                          { color: isBilled ? colors.success : colors.warning },
                        ]}
                      >
                        {item.billing_status}
                      </Text>
                    </View>
                  </View>
                );
              })}

              {/* Pagination Controls */}
              <View style={styles.paginationRow}>
                <Pressable
                  style={[styles.pageBtn, page <= 1 && styles.pageBtnDisabled]}
                  disabled={page <= 1}
                  onPress={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <Text style={styles.pageBtnText}>Previous</Text>
                </Pressable>
                <Text style={styles.pageInfo}>
                  Page {listData.meta.page} of {listData.meta.total_pages}
                </Text>
                <Pressable
                  style={[
                    styles.pageBtn,
                    page >= listData.meta.total_pages && styles.pageBtnDisabled,
                  ]}
                  disabled={page >= listData.meta.total_pages}
                  onPress={() => setPage((p) => p + 1)}
                >
                  <Text style={styles.pageBtnText}>Next</Text>
                </Pressable>
              </View>
            </>
          ) : (
            <Text style={styles.emptyText}>No billing records match the current filter.</Text>
          )}
        </View>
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
    gap: spacing.lg,
    paddingBottom: spacing.xxl,
    backgroundColor: colors.background,
    flexGrow: 1,
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
  },
  controlsCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.md,
  },
  segmented: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
    padding: 4,
  },
  segBtn: {
    flex: 1,
    paddingVertical: 8,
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
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepBtn: {
    padding: 6,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
  },
  periodLabel: {
    ...typography.body,
    fontWeight: '700',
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
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  listCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  sectionTitle: {
    ...typography.heading,
    fontSize: 16,
    color: colors.textPrimary,
  },
  filterRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  filterChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceMuted,
  },
  filterChipActive: {
    backgroundColor: colors.primary,
  },
  filterChipText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  filterChipTextActive: {
    color: '#FFFFFF',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: colors.textPrimary,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.surfaceMuted,
    gap: spacing.sm,
  },
  listRowLeft: {
    flex: 1,
    gap: 2,
  },
  barcodeText: {
    ...typography.body,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  listMeta: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  paginationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.surfaceMuted,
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
  emptyText: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
    paddingVertical: spacing.md,
  },
});
