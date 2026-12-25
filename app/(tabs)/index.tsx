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

const DOT_COLORS: Record<ActionItem['severity'], string> = {
  danger: colors.danger,
  warning: colors.warning,
  info: colors.info,
  ok: colors.success,
};

export default function DashboardTab() {
  const router = useRouter();
  const presets = useMemo(() => getDatePresets(), []);
  const [selectedPreset, setSelectedPreset] = useState<DatePresetKey>('all');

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
  const billingPct = Math.min(100, Math.max(0, summary?.billing_snapshot.billing_rate_pct ?? 0));

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <TenantHeader title="Overview" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={colors.textPrimary}
          />
        }
      >
        <View style={styles.inner}>
          {/* Restrained Date Range Filter Bar */}
          <ScrollView
            horizontal
            style={styles.presetScroll}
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

          {summaryQuery.isLoading ? (
            <View style={styles.centerBox}>
              <ActivityIndicator size="small" color={colors.textPrimary} />
              <Text style={styles.loadingText}>Loading clinic metrics…</Text>
            </View>
          ) : summaryQuery.isError ? (
            <View style={styles.errorCard}>
              <Text style={styles.errorTitle}>Unable to load overview</Text>
              <Text style={styles.errorDesc}>
                {summaryQuery.error instanceof Error
                  ? summaryQuery.error.message
                  : 'Check your connection and try again.'}
              </Text>
              <Pressable style={styles.retryBtn} onPress={handleRefresh}>
                <Text style={styles.retryBtnText}>Retry</Text>
              </Pressable>
            </View>
          ) : summary ? (
            <>
              {/* Lead Architectural Billing Completion Card */}
              <Pressable
                style={({ pressed }) => [styles.leadCard, pressed && styles.cardPressed]}
                onPress={() => router.push('/(tabs)/billing')}
              >
                <View style={styles.leadHeader}>
                  <View>
                    <Text style={styles.leadLabel}>Billing completion</Text>
                    <Text style={styles.leadPeriod}>
                      {summary.billing_snapshot.period_start && summary.billing_snapshot.period_end
                        ? `${summary.billing_snapshot.period_start} – ${summary.billing_snapshot.period_end}`
                        : 'All time'}
                    </Text>
                  </View>
                  <View style={styles.leadLink}>
                    <Text style={styles.leadLinkText}>Details</Text>
                    <Ionicons name="chevron-forward" size={14} color={colors.textSecondary} />
                  </View>
                </View>

                <View style={styles.leadRateRow}>
                  <Text style={styles.leadRate}>
                    {summary.billing_snapshot.billing_rate_pct}%
                  </Text>
                  <Text style={styles.leadRateSub}>of delivered orders billed</Text>
                </View>

                <View style={styles.progressTrack}>
                  <View style={[styles.progressFill, { width: `${billingPct}%` }]} />
                </View>

                <View style={styles.ledgerRow}>
                  <View style={styles.ledgerCell}>
                    <Text style={styles.ledgerVal}>
                      {summary.billing_snapshot.delivered_billed.toLocaleString()}
                    </Text>
                    <Text style={styles.ledgerLbl}>Billed</Text>
                  </View>
                  <View style={styles.ledgerDivider} />
                  <View style={styles.ledgerCell}>
                    <Text
                      style={[
                        styles.ledgerVal,
                        summary.billing_snapshot.delivered_unbilled > 0 && {
                          color: colors.warning,
                        },
                      ]}
                    >
                      {summary.billing_snapshot.delivered_unbilled.toLocaleString()}
                    </Text>
                    <Text style={styles.ledgerLbl}>Unbilled</Text>
                  </View>
                  <View style={styles.ledgerDivider} />
                  <View style={styles.ledgerCell}>
                    <Text style={styles.ledgerVal}>
                      {summary.billing_snapshot.delivered_total.toLocaleString()}
                    </Text>
                    <Text style={styles.ledgerLbl}>Delivered</Text>
                  </View>
                </View>
              </Pressable>

              {/* 2x2 Minimal Metric Grid */}
              <View style={styles.kpiGrid}>
                <KpiCard
                  label="Active patients"
                  value={formatCompactNumber(summary.total_patients)}
                  subtitle={`${summary.total_patients.toLocaleString()} total`}
                  icon="people"
                  onPress={() => router.push('/(tabs)/reports')}
                />
                <KpiCard
                  label="Doctors"
                  value={formatCompactNumber(summary.total_doctors)}
                  subtitle="Referring providers"
                  icon="medkit"
                />
                <KpiCard
                  label="Pending deliveries"
                  value={summary.delivery.pending.toLocaleString()}
                  subtitle={`${summary.delivery.delivered.toLocaleString()} delivered`}
                  icon="cube"
                  onPress={() => router.push('/(tabs)/operations')}
                />
                <KpiCard
                  label="Unsigned SWOs"
                  value={summary.swo.unsigned.toLocaleString()}
                  subtitle={`${summary.swo.signed.toLocaleString()} signed`}
                  icon="document-text"
                  accentColor={summary.swo.unsigned > 0 ? colors.danger : undefined}
                  onPress={() => router.push('/(tabs)/operations')}
                />
              </View>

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

          {/* Action Required Ledger */}
          <View style={styles.card}>
            <Text style={styles.sectionHeading}>Attention needed</Text>
            {actionItemsQuery.data && actionItemsQuery.data.length > 0 ? (
              actionItemsQuery.data.map((item) => (
                <Pressable
                  key={item.key}
                  style={({ pressed }) => [styles.actionRow, pressed && styles.cardPressed]}
                  onPress={() => navigateToTarget(item.target)}
                >
                  <View
                    style={[styles.statusDot, { backgroundColor: DOT_COLORS[item.severity] }]}
                  />
                  <Text style={styles.actionLabel}>{item.label}</Text>
                  <Text style={styles.actionCount}>{item.count.toLocaleString()}</Text>
                  <Ionicons name="chevron-forward" size={14} color={colors.textMuted} />
                </Pressable>
              ))
            ) : (
              <Text style={styles.emptyText}>No open items.</Text>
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
              <Text style={styles.emptyText}>No active announcements.</Text>
            )}
          </View>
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
  scroll: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  inner: {
    width: '100%',
    maxWidth: 740,
    alignSelf: 'center',
    gap: spacing.md,
  },
  presetScroll: {
    flexGrow: 0,
    flexShrink: 0,
  },
  presetRow: {
    gap: 6,
    alignItems: 'center',
  },
  presetChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  presetChipActive: {
    backgroundColor: colors.textPrimary,
    borderColor: colors.textPrimary,
  },
  presetText: {
    fontSize: 12,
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
    ...typography.caption,
    color: colors.textSecondary,
  },
  errorCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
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
    backgroundColor: colors.textPrimary,
    paddingHorizontal: spacing.xl,
    paddingVertical: 9,
    borderRadius: radius.md,
  },
  retryBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  leadCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  cardPressed: {
    backgroundColor: colors.surfaceMuted,
  },
  leadHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  leadLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    letterSpacing: -0.2,
  },
  leadPeriod: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  leadLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  leadLinkText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  leadRateRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.sm,
  },
  leadRate: {
    fontSize: 38,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: -1.2,
    fontVariant: ['tabular-nums'],
  },
  leadRateSub: {
    fontSize: 13,
    color: colors.textMuted,
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.surfaceMuted,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: colors.primary,
  },
  ledgerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  ledgerCell: {
    flex: 1,
    alignItems: 'center',
  },
  ledgerDivider: {
    width: 1,
    height: 24,
    backgroundColor: colors.border,
  },
  ledgerVal: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  ledgerLbl: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  sectionHeading: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    letterSpacing: -0.2,
    marginBottom: 4,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    borderTopWidth: 1,
    borderTopColor: colors.surfaceMuted,
    gap: 10,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: radius.full,
  },
  actionLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textPrimary,
    flex: 1,
  },
  actionCount: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
    marginRight: 2,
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
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    flex: 1,
  },
  annDate: {
    fontSize: 11,
    color: colors.textMuted,
  },
  annBody: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  emptyText: {
    fontSize: 13,
    color: colors.textMuted,
    paddingVertical: spacing.xs,
  },
});
