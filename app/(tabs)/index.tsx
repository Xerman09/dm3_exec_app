import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  type ActionItem,
  fetchDashboardActionItems,
  fetchDashboardAnnouncements,
  fetchDashboardSummary,
} from '@/api/dashboard';
import { TenantHeader } from '@/components/TenantHeader';
import { ActivityTrendCard } from '@/features/dashboard/components/ActivityTrendCard';
import { KpiCard } from '@/features/dashboard/components/KpiCard';
import { SwoBreakdownCard } from '@/features/dashboard/components/SwoBreakdownCard';
import { type DatePresetKey, getDatePresets } from '@/features/dashboard/datePresets';
import { colors, radius, spacing, typography } from '@/theme/tokens';
import { formatCompactNumber } from '@/utils/formatters';

const SEVERITY_COLORS: Record<ActionItem['severity'], { bg: string; fg: string }> = {
  danger: { bg: colors.dangerSoft, fg: colors.danger },
  warning: { bg: colors.warningSoft, fg: colors.warning },
  info: { bg: colors.infoSoft, fg: colors.info },
  ok: { bg: colors.successSoft, fg: colors.success },
};

export default function DashboardTab() {
  const router = useRouter();
  const presets = useMemo(() => getDatePresets(), []);
  const [selectedPreset, setSelectedPreset] = useState<DatePresetKey>('month');

  const activeRange = useMemo(
    () => presets.find((p) => p.key === selectedPreset) ?? presets[0],
    [presets, selectedPreset],
  );

  const summaryQuery = useQuery({
    queryKey: ['dashboard', 'summary', activeRange.start_date ?? 'all', activeRange.end_date ?? 'all'],
    queryFn: () =>
      fetchDashboardSummary(
        activeRange.start_date
          ? { start_date: activeRange.start_date, end_date: activeRange.end_date }
          : undefined,
      ),
  });

  const announcementsQuery = useQuery({
    queryKey: ['dashboard', 'announcements'],
    queryFn: fetchDashboardAnnouncements,
  });

  const actionItemsQuery = useQuery({
    queryKey: ['dashboard', 'action-items'],
    queryFn: fetchDashboardActionItems,
  });

  const isRefreshing =
    summaryQuery.isRefetching || announcementsQuery.isRefetching || actionItemsQuery.isRefetching;

  const handleRefresh = () => {
    void Promise.all([
      summaryQuery.refetch(),
      announcementsQuery.refetch(),
      actionItemsQuery.refetch(),
    ]);
  };

  const navigateToTarget = (target: ActionItem['target']) => {
    if (target === 'operations') router.push('/(tabs)/operations');
    else if (target === 'billing') router.push('/(tabs)/billing');
    else router.push('/(tabs)/more');
  };

  const summary = summaryQuery.data;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <TenantHeader title="Executive Dashboard" subtitle="Real-time clinic KPIs & action alerts" />

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
          />
        }
      >
        {/* Date Range Preset Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.presetRow}
        >
          {presets.map((preset) => {
            const active = preset.key === selectedPreset;
            return (
              <Pressable
                key={preset.key}
                style={[styles.presetChip, active && styles.presetChipActive]}
                onPress={() => setSelectedPreset(preset.key)}
              >
                <Text style={[styles.presetText, active && styles.presetTextActive]}>
                  {preset.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Loading / Error State */}
        {summaryQuery.isLoading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loadingText}>Loading clinic KPIs…</Text>
          </View>
        ) : summaryQuery.isError ? (
          <View style={styles.errorCard}>
            <Ionicons name="cloud-offline-outline" size={24} color={colors.danger} />
            <Text style={styles.errorTitle}>Unable to load dashboard</Text>
            <Text style={styles.errorDesc}>
              {summaryQuery.error instanceof Error
                ? summaryQuery.error.message
                : 'Please check your connection and try again.'}
            </Text>
            <Pressable style={styles.retryBtn} onPress={handleRefresh}>
              <Text style={styles.retryBtnText}>Retry</Text>
            </Pressable>
          </View>
        ) : summary ? (
          <>
            {/* 2x2 KPI Grid */}
            <View style={styles.kpiGrid}>
              <KpiCard
                label="Active Patients"
                value={formatCompactNumber(summary.total_patients)}
                subtitle={`${summary.total_patients.toLocaleString()} total`}
                icon="people-outline"
                accentColor={colors.primary}
                softBg={colors.primarySoft}
                onPress={() => router.push('/(tabs)/reports')}
              />
              <KpiCard
                label="Doctors"
                value={formatCompactNumber(summary.total_doctors)}
                subtitle="Referring providers"
                icon="medkit-outline"
                accentColor={colors.info}
                softBg={colors.infoSoft}
              />
              <KpiCard
                label="Pending Deliveries"
                value={summary.delivery.pending}
                subtitle={`${summary.delivery.delivered} delivered`}
                icon="cube-outline"
                accentColor={colors.warning}
                softBg={colors.warningSoft}
                onPress={() => router.push('/(tabs)/operations')}
              />
              <KpiCard
                label="Unsigned SWOs"
                value={summary.swo.unsigned}
                subtitle={`${summary.swo.signed} signed`}
                icon="document-text-outline"
                accentColor={summary.swo.unsigned > 0 ? colors.danger : colors.success}
                softBg={summary.swo.unsigned > 0 ? colors.dangerSoft : colors.successSoft}
                onPress={() => router.push('/(tabs)/operations')}
              />
            </View>

            {/* Billing Snapshot */}
            <Pressable style={styles.billingCard} onPress={() => router.push('/(tabs)/billing')}>
              <View style={styles.billingTop}>
                <View>
                  <Text style={styles.sectionHeading}>Billing Completion</Text>
                  <Text style={styles.billingPeriod}>
                    {summary.billing_snapshot.period_start} → {summary.billing_snapshot.period_end}
                  </Text>
                </View>
                <Text style={styles.billingRate}>
                  {summary.billing_snapshot.billing_rate_pct}%
                </Text>
              </View>
              <View style={styles.billingStatsRow}>
                <View style={styles.billingStat}>
                  <Text style={styles.billingStatVal}>
                    {summary.billing_snapshot.delivered_billed}
                  </Text>
                  <Text style={styles.billingStatLbl}>Billed</Text>
                </View>
                <View style={styles.billingStat}>
                  <Text style={[styles.billingStatVal, { color: colors.warning }]}>
                    {summary.billing_snapshot.delivered_unbilled}
                  </Text>
                  <Text style={styles.billingStatLbl}>Unbilled</Text>
                </View>
                <View style={styles.billingStat}>
                  <Text style={styles.billingStatVal}>
                    {summary.billing_snapshot.delivered_total}
                  </Text>
                  <Text style={styles.billingStatLbl}>Delivered Total</Text>
                </View>
              </View>
            </Pressable>

            {/* Charts */}
            <SwoBreakdownCard
              signed={summary.swo.signed}
              unsigned={summary.swo.unsigned}
              others={summary.swo.others}
              total={summary.swo.total}
            />

            <ActivityTrendCard points={summary.activity_trend} />
          </>
        ) : null}

        {/* Action Required */}
        <View style={styles.card}>
          <Text style={styles.sectionHeading}>Action Required</Text>
          {actionItemsQuery.data && actionItemsQuery.data.length > 0 ? (
            actionItemsQuery.data.map((item) => {
              const sev = SEVERITY_COLORS[item.severity];
              return (
                <Pressable
                  key={item.key}
                  style={styles.actionRow}
                  onPress={() => navigateToTarget(item.target)}
                >
                  <Text style={styles.actionLabel}>{item.label}</Text>
                  <View style={styles.actionRight}>
                    <View style={[styles.countPill, { backgroundColor: sev.bg }]}>
                      <Text style={[styles.countPillText, { color: sev.fg }]}>{item.count}</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
                  </View>
                </Pressable>
              );
            })
          ) : (
            <Text style={styles.emptyText}>No urgent items right now.</Text>
          )}
        </View>

        {/* Announcements */}
        <View style={styles.card}>
          <Text style={styles.sectionHeading}>Announcements</Text>
          {announcementsQuery.data && announcementsQuery.data.length > 0 ? (
            announcementsQuery.data.map((ann) => (
              <View key={ann.id} style={styles.annItem}>
                <View style={styles.annTop}>
                  <Text style={styles.annTitle}>{ann.title}</Text>
                  {ann.posting_date ? (
                    <Text style={styles.annDate}>{ann.posting_date}</Text>
                  ) : null}
                </View>
                <Text style={styles.annBody} numberOfLines={3}>
                  {ann.content}
                </Text>
              </View>
            ))
          ) : (
            <Text style={styles.emptyText}>No active announcements for your business.</Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  presetRow: {
    gap: spacing.sm,
  },
  presetChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  presetChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  presetText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  presetTextActive: {
    color: '#FFFFFF',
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
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
  },
  errorTitle: {
    ...typography.heading,
    color: colors.textPrimary,
  },
  errorDesc: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  retryBtn: {
    marginTop: spacing.xs,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    paddingVertical: 10,
    borderRadius: radius.md,
  },
  retryBtnText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  billingCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  billingTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  billingPeriod: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: 2,
  },
  billingRate: {
    ...typography.kpiValue,
    color: colors.primary,
  },
  billingStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  billingStat: {
    alignItems: 'center',
    flex: 1,
  },
  billingStatVal: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  billingStatLbl: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  sectionHeading: {
    ...typography.heading,
    fontSize: 16,
    color: colors.textPrimary,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.surfaceMuted,
  },
  actionLabel: {
    ...typography.body,
    color: colors.textPrimary,
    flex: 1,
    paddingRight: spacing.sm,
  },
  actionRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  countPill: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.full,
    minWidth: 32,
    alignItems: 'center',
  },
  countPillText: {
    ...typography.caption,
    fontWeight: '700',
  },
  annItem: {
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.surfaceMuted,
    gap: 4,
  },
  annTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  annTitle: {
    ...typography.body,
    fontWeight: '600',
    color: colors.textPrimary,
    flex: 1,
  },
  annDate: {
    ...typography.caption,
    color: colors.textMuted,
  },
  annBody: {
    ...typography.caption,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  emptyText: {
    ...typography.body,
    color: colors.textMuted,
    paddingVertical: spacing.xs,
  },
});
