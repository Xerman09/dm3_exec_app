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
import { colors, radius, shadows, spacing, typography } from '@/theme/tokens';
import { formatCompactNumber } from '@/utils/formatters';

const SEVERITY_COLORS: Record<ActionItem['severity'], { bg: string; fg: string; icon: keyof typeof Ionicons.glyphMap }> = {
  danger: { bg: colors.dangerSoft, fg: colors.danger, icon: 'alert-circle' },
  warning: { bg: colors.warningSoft, fg: colors.warning, icon: 'time' },
  info: { bg: colors.infoSoft, fg: colors.info, icon: 'chatbox-ellipses' },
  ok: { bg: colors.successSoft, fg: colors.success, icon: 'checkmark-circle' },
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
      <TenantHeader title="Executive Dashboard" subtitle="Real-time clinic KPIs & action alerts" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
          />
        }
      >
        <View style={styles.inner}>
          {/* Date Range Preset Chips */}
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

          {/* Loading / Error State */}
          {summaryQuery.isLoading ? (
            <View style={styles.centerBox}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={styles.loadingText}>Loading clinic KPIs…</Text>
            </View>
          ) : summaryQuery.isError ? (
            <View style={[styles.errorCard, shadows.card]}>
              <Ionicons name="cloud-offline-outline" size={28} color={colors.danger} />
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
              {/* Featured Dark Executive Billing Hero Card */}
              <Pressable
                style={({ pressed }) => [
                  styles.heroCard,
                  shadows.elevated,
                  pressed && { opacity: 0.94 },
                ]}
                onPress={() => router.push('/(tabs)/billing')}
              >
                <View style={styles.heroTop}>
                  <View>
                    <Text style={styles.heroKicker}>BILLING COMPLETION</Text>
                    <Text style={styles.heroPeriod}>
                      {summary.billing_snapshot.period_start && summary.billing_snapshot.period_end
                        ? `${summary.billing_snapshot.period_start} → ${summary.billing_snapshot.period_end}`
                        : 'All Time'}
                    </Text>
                  </View>
                  <View style={styles.heroCta}>
                    <Text style={styles.heroCtaText}>Analytics</Text>
                    <Ionicons name="arrow-forward" size={14} color={colors.primaryLight} />
                  </View>
                </View>

                <View style={styles.heroRateRow}>
                  <Text style={styles.heroRate}>{summary.billing_snapshot.billing_rate_pct}%</Text>
                  <Text style={styles.heroRateSub}>of delivered orders billed</Text>
                </View>

                <View style={styles.heroProgressTrack}>
                  <View style={[styles.heroProgressFill, { width: `${billingPct}%` }]} />
                </View>

                <View style={styles.heroStatsRow}>
                  <View style={styles.heroStat}>
                    <Text style={styles.heroStatVal}>
                      {summary.billing_snapshot.delivered_billed.toLocaleString()}
                    </Text>
                    <Text style={styles.heroStatLbl}>Billed</Text>
                  </View>
                  <View style={styles.heroDivider} />
                  <View style={styles.heroStat}>
                    <Text style={[styles.heroStatVal, { color: '#FBBF24' }]}>
                      {summary.billing_snapshot.delivered_unbilled.toLocaleString()}
                    </Text>
                    <Text style={styles.heroStatLbl}>Unbilled</Text>
                  </View>
                  <View style={styles.heroDivider} />
                  <View style={styles.heroStat}>
                    <Text style={styles.heroStatVal}>
                      {summary.billing_snapshot.delivered_total.toLocaleString()}
                    </Text>
                    <Text style={styles.heroStatLbl}>Delivered</Text>
                  </View>
                </View>
              </Pressable>

              {/* 2x2 KPI Grid */}
              <View style={styles.kpiGrid}>
                <KpiCard
                  label="Active Patients"
                  value={formatCompactNumber(summary.total_patients)}
                  subtitle={`${summary.total_patients.toLocaleString()} total`}
                  icon="people"
                  accentColor={colors.primary}
                  softBg={colors.primarySoft}
                  onPress={() => router.push('/(tabs)/reports')}
                />
                <KpiCard
                  label="Referring Doctors"
                  value={formatCompactNumber(summary.total_doctors)}
                  subtitle="Active network"
                  icon="medkit"
                  accentColor={colors.info}
                  softBg={colors.infoSoft}
                />
                <KpiCard
                  label="Pending Deliveries"
                  value={summary.delivery.pending.toLocaleString()}
                  subtitle={`${summary.delivery.delivered.toLocaleString()} delivered`}
                  icon="cube"
                  accentColor={colors.warning}
                  softBg={colors.warningSoft}
                  onPress={() => router.push('/(tabs)/operations')}
                />
                <KpiCard
                  label="Unsigned SWOs"
                  value={summary.swo.unsigned.toLocaleString()}
                  subtitle={`${summary.swo.signed.toLocaleString()} signed`}
                  icon="document-text"
                  accentColor={summary.swo.unsigned > 0 ? colors.danger : colors.success}
                  softBg={summary.swo.unsigned > 0 ? colors.dangerSoft : colors.successSoft}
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

          {/* Action Required */}
          <View style={[styles.card, shadows.card]}>
            <View style={styles.cardHeaderRow}>
              <Text style={styles.sectionHeading}>Action Required</Text>
              <Ionicons name="notifications-outline" size={18} color={colors.textMuted} />
            </View>
            {actionItemsQuery.data && actionItemsQuery.data.length > 0 ? (
              actionItemsQuery.data.map((item) => {
                const sev = SEVERITY_COLORS[item.severity];
                return (
                  <Pressable
                    key={item.key}
                    style={({ pressed }) => [styles.actionRow, pressed && { opacity: 0.7 }]}
                    onPress={() => navigateToTarget(item.target)}
                  >
                    <View style={[styles.actionIcon, { backgroundColor: sev.bg }]}>
                      <Ionicons name={sev.icon} size={16} color={sev.fg} />
                    </View>
                    <Text style={styles.actionLabel}>{item.label}</Text>
                    <View style={styles.actionRight}>
                      <View style={[styles.countPill, { backgroundColor: sev.bg }]}>
                        <Text style={[styles.countPillText, { color: sev.fg }]}>
                          {item.count.toLocaleString()}
                        </Text>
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
          <View style={[styles.card, shadows.card]}>
            <View style={styles.cardHeaderRow}>
              <Text style={styles.sectionHeading}>Announcements</Text>
              <Ionicons name="megaphone-outline" size={18} color={colors.textMuted} />
            </View>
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
    maxWidth: 760,
    alignSelf: 'center',
    gap: spacing.lg,
  },
  presetScroll: {
    flexGrow: 0,
    flexShrink: 0,
  },
  presetRow: {
    gap: spacing.sm,
    alignItems: 'center',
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
    backgroundColor: colors.navy,
    borderColor: colors.navy,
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
  heroCard: {
    backgroundColor: colors.navy,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.navyBorder,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  heroKicker: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    color: colors.primaryLight,
  },
  heroPeriod: {
    ...typography.caption,
    color: colors.navyMuted,
    marginTop: 2,
  },
  heroCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.navyElevated,
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
    borderRadius: radius.full,
  },
  heroCtaText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primaryLight,
  },
  heroRateRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.sm,
  },
  heroRate: {
    fontSize: 38,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -1,
    fontVariant: ['tabular-nums'],
  },
  heroRateSub: {
    ...typography.caption,
    color: colors.navyMuted,
  },
  heroProgressTrack: {
    height: 8,
    borderRadius: radius.full,
    backgroundColor: colors.navyElevated,
    overflow: 'hidden',
  },
  heroProgressFill: {
    height: '100%',
    borderRadius: radius.full,
    backgroundColor: colors.primaryLight,
  },
  heroStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.navyElevated,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
  },
  heroStat: {
    flex: 1,
    alignItems: 'center',
  },
  heroDivider: {
    width: 1,
    height: 26,
    backgroundColor: colors.navyBorder,
  },
  heroStatVal: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
    fontVariant: ['tabular-nums'],
  },
  heroStatLbl: {
    fontSize: 11,
    color: colors.navyMuted,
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
    gap: spacing.sm,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  sectionHeading: {
    ...typography.heading,
    color: colors.textPrimary,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.surfaceMuted,
    gap: spacing.sm,
  },
  actionIcon: {
    width: 32,
    height: 32,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: {
    ...typography.body,
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    flex: 1,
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
    minWidth: 34,
    alignItems: 'center',
  },
  countPillText: {
    ...typography.caption,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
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
    fontWeight: '700',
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
