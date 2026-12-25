import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  exportReportCsv,
  fetchBusinessReport,
  fetchStandardReport,
} from '@/api/reports';
import { TenantHeader } from '@/components/TenantHeader';
import { KpiCard } from '@/features/dashboard/components/KpiCard';
import { HorizontalBarList } from '@/features/reports/components/HorizontalBarList';
import { colors, radius, spacing, typography } from '@/theme/tokens';

type ReportTabKey = 'business' | 'standard';
type StandardPeriodType = 'weekly' | 'monthly' | 'consolidated';

function getCurrentYm(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

function shiftYm(ym: string, delta: number): string {
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function formatYmLabel(ym: string): string {
  const [y, m] = ym.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export default function ReportsTab() {
  const [activeTab, setActiveTab] = useState<ReportTabKey>('business');
  const [standardType, setStandardType] = useState<StandardPeriodType>('monthly');
  const [ym, setYm] = useState<string>(getCurrentYm);
  const [year, setYear] = useState<string>(() => String(new Date().getFullYear()));
  const [exporting, setExporting] = useState(false);

  const [ymYear, ymMonth] = ym.split('-').map(Number);

  const businessQuery = useQuery({
    queryKey: ['reports', 'business', ymYear, ymMonth],
    queryFn: () => fetchBusinessReport({ month: ymMonth, year: ymYear }),
    enabled: activeTab === 'business',
  });

  const standardQuery = useQuery({
    queryKey: ['reports', 'standard', standardType, ym, year],
    queryFn: () => fetchStandardReport({ type: standardType, month: ym, year }),
    enabled: activeTab === 'standard',
  });

  const activeQuery = activeTab === 'business' ? businessQuery : standardQuery;

  const handleExportCsv = async () => {
    setExporting(true);
    let tempFile: File | null = null;
    try {
      const exported = await exportReportCsv({
        report_type: activeTab,
        month: ym,
        year,
      });

      if (Platform.OS === 'web') {
        Alert.alert('CSV Ready', `Generated ${exported.filename} (${exported.csv_content.length} bytes).`);
        return;
      }

      const canShare = await Sharing.isAvailableAsync();
      if (!canShare) {
        Alert.alert('Sharing Unavailable', 'Native file sharing is not available on this device.');
        return;
      }

      tempFile = new File(Paths.cache, exported.filename);
      tempFile.create({ overwrite: true });
      tempFile.write(exported.csv_content);

      await Sharing.shareAsync(tempFile.uri, {
        mimeType: exported.mime_type,
        dialogTitle: 'Export DM3 Exec Aggregate Report',
      });
    } catch (err) {
      Alert.alert(
        'Export Failed',
        err instanceof Error ? err.message : 'Unable to export report at this time.',
      );
    } finally {
      // Wipe temporary cached file immediately after sharing (HIPAA hygiene)
      if (tempFile && tempFile.exists) {
        try {
          tempFile.delete();
        } catch {
          // Ignore cleanup errors
        }
      }
      setExporting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <TenantHeader title="Reports & Export" subtitle="Business, Standard, and T-Code analytics" />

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
        {/* Report Type Switcher + Export Button */}
        <View style={styles.topControls}>
          <View style={styles.segmented}>
            <Pressable
              style={[styles.segBtn, activeTab === 'business' && styles.segBtnActive]}
              onPress={() => setActiveTab('business')}
            >
              <Text style={[styles.segText, activeTab === 'business' && styles.segTextActive]}>
                Business Report
              </Text>
            </Pressable>
            <Pressable
              style={[styles.segBtn, activeTab === 'standard' && styles.segBtnActive]}
              onPress={() => setActiveTab('standard')}
            >
              <Text style={[styles.segText, activeTab === 'standard' && styles.segTextActive]}>
                Standard Funnel
              </Text>
            </Pressable>
          </View>

          {activeTab === 'standard' ? (
            <View style={styles.chipRow}>
              {(['weekly', 'monthly', 'consolidated'] as const).map((t) => {
                const active = standardType === t;
                return (
                  <Pressable
                    key={t}
                    style={[styles.chip, active && styles.chipActive]}
                    onPress={() => setStandardType(t)}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>
                      {t === 'weekly' ? 'Weekly' : t === 'monthly' ? 'Monthly' : 'Yearly'}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          ) : null}

          {!(activeTab === 'standard' && standardType === 'weekly') ? (
            <View style={styles.stepperRow}>
              <Pressable
                style={styles.stepBtn}
                onPress={() => {
                  if (activeTab === 'standard' && standardType === 'consolidated') {
                    setYear((y) => String(Number(y) - 1));
                  } else {
                    setYm((prev) => shiftYm(prev, -1));
                  }
                }}
              >
                <Ionicons name="chevron-back" size={20} color={colors.textPrimary} />
              </Pressable>
              <Text style={styles.periodLabel}>
                {activeTab === 'standard' && standardType === 'consolidated'
                  ? `Consolidated ${year}`
                  : formatYmLabel(ym)}
              </Text>
              <Pressable
                style={styles.stepBtn}
                onPress={() => {
                  if (activeTab === 'standard' && standardType === 'consolidated') {
                    setYear((y) => String(Number(y) + 1));
                  } else {
                    setYm((prev) => shiftYm(prev, 1));
                  }
                }}
              >
                <Ionicons name="chevron-forward" size={20} color={colors.textPrimary} />
              </Pressable>
            </View>
          ) : null}

          <Pressable
            style={[styles.exportBtn, exporting && styles.exportBtnDisabled]}
            onPress={() => void handleExportCsv()}
            disabled={exporting}
          >
            {exporting ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <>
                <Ionicons name="share-outline" size={18} color="#FFFFFF" />
                <Text style={styles.exportBtnText}>Export Aggregate CSV (HIPAA Audited)</Text>
              </>
            )}
          </Pressable>
        </View>

        {/* Body */}
        {activeQuery.isLoading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loadingText}>Generating report…</Text>
          </View>
        ) : activeQuery.isError ? (
          <View style={styles.errorCard}>
            <Text style={styles.errorText}>
              {activeQuery.error instanceof Error
                ? activeQuery.error.message
                : 'Unable to load report.'}
            </Text>
            <Pressable style={styles.retryBtn} onPress={() => void activeQuery.refetch()}>
              <Text style={styles.retryText}>Retry</Text>
            </Pressable>
          </View>
        ) : activeTab === 'business' && businessQuery.data ? (
          <>
            <View style={styles.kpiGrid}>
              <KpiCard
                label="Active Patients"
                value={businessQuery.data.deliveries.active_total}
                subtitle={`As of ${businessQuery.data.period.label}`}
                icon="people-outline"
                accentColor={colors.primary}
                softBg={colors.primarySoft}
              />
              <KpiCard
                label="Delivered Patients"
                value={businessQuery.data.deliveries.delivered_total}
                subtitle={`${businessQuery.data.deliveries.medicare_total} Medicare`}
                icon="cube-outline"
                accentColor={colors.info}
                softBg={colors.infoSoft}
              />
              <KpiCard
                label="T-Codes Total"
                value={businessQuery.data.deliveries.tcodes_total}
                subtitle={`${businessQuery.data.deliveries.tcodes_new} new · ${businessQuery.data.deliveries.tcodes_repeat} repeat`}
                icon="layers-outline"
                accentColor={colors.success}
                softBg={colors.successSoft}
              />
            </View>

            <HorizontalBarList
              title="Patient Status Distribution"
              items={businessQuery.data.statuses}
              barColor={colors.primary}
            />

            <HorizontalBarList
              title="Top Referral Sources"
              items={businessQuery.data.referrals}
              barColor={colors.info}
            />
          </>
        ) : activeTab === 'standard' && standardQuery.data ? (
          <>
            <View style={styles.funnelCard}>
              <Text style={styles.sectionTitle}>
                Activity Funnel · {standardQuery.data.label}
              </Text>
              {(
                [
                  { label: 'Active Patients', value: standardQuery.data.funnel.active_patients, color: colors.primary },
                  { label: 'Signed SWOs', value: standardQuery.data.funnel.signed_swos, color: colors.info },
                  { label: 'Delivered Orders', value: standardQuery.data.funnel.delivered_orders, color: colors.warning },
                  { label: 'Billed Orders', value: standardQuery.data.funnel.billed_orders, color: colors.primaryLight },
                  { label: 'Paid Orders', value: standardQuery.data.funnel.paid_orders, color: colors.success },
                ] as const
              ).map((stage) => (
                <View key={stage.label} style={styles.funnelRow}>
                  <View style={styles.funnelLeft}>
                    <View style={[styles.funnelDot, { backgroundColor: stage.color }]} />
                    <Text style={styles.funnelLabel}>{stage.label}</Text>
                  </View>
                  <Text style={styles.funnelValue}>{stage.value.toLocaleString()}</Text>
                </View>
              ))}
            </View>

            <HorizontalBarList
              title="Top Delivered HCPCS / T-Codes"
              items={standardQuery.data.top_hcpcs.map((h) => ({ label: h.code, count: h.count }))}
              barColor={colors.primaryDark}
            />
          </>
        ) : null}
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
  topControls: {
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
  chipRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  chip: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
  },
  chipActive: {
    backgroundColor: colors.primary,
  },
  chipText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  chipTextActive: {
    color: '#FFFFFF',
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
  exportBtn: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: 11,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.sm,
  },
  exportBtnDisabled: {
    opacity: 0.7,
  },
  exportBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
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
  funnelCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  sectionTitle: {
    ...typography.heading,
    fontSize: 16,
    color: colors.textPrimary,
    marginBottom: 4,
  },
  funnelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.surfaceMuted,
  },
  funnelLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  funnelDot: {
    width: 10,
    height: 10,
    borderRadius: radius.full,
  },
  funnelLabel: {
    ...typography.body,
    color: colors.textPrimary,
  },
  funnelValue: {
    ...typography.heading,
    fontSize: 17,
    color: colors.textPrimary,
  },
});
