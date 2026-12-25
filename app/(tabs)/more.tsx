import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { logoutApi } from '@/api/auth';
import { TenantHeader } from '@/components/TenantHeader';
import { AuditLogsPanel } from '@/features/admin/components/AuditLogsPanel';
import { BusinessProfilePanel } from '@/features/admin/components/BusinessProfilePanel';
import { ComplaintsPanel } from '@/features/admin/components/ComplaintsPanel';
import { TeamDirectoryPanel } from '@/features/admin/components/TeamDirectoryPanel';
import { NotificationsPanel } from '@/features/notifications/components/NotificationsPanel';
import { useBiometrics } from '@/hooks/useBiometrics';
import { useAuthStore } from '@/store/authStore';
import { colors, radius, spacing, typography } from '@/theme/tokens';

type AdminSection = 'security' | 'alerts' | 'team' | 'profile' | 'complaints' | 'audit';

const SECTIONS: { key: AdminSection; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'security', label: 'Security', icon: 'shield-checkmark-outline' },
  { key: 'alerts', label: 'Alerts', icon: 'notifications-outline' },
  { key: 'team', label: 'Team', icon: 'people-outline' },
  { key: 'profile', label: 'Clinic Profile', icon: 'business-outline' },
  { key: 'complaints', label: 'Complaints', icon: 'chatbox-ellipses-outline' },
  { key: 'audit', label: 'Audit Logs', icon: 'document-text-outline' },
];

export default function MoreTab() {
  const [section, setSection] = useState<AdminSection>('security');

  const user = useAuthStore((s) => s.user);
  const business = useAuthStore((s) => s.business);
  const biometricEnabled = useAuthStore((s) => s.biometricEnabled);
  const idleTimeoutMinutes = useAuthStore((s) => s.idleTimeoutMinutes);
  const setBiometricEnabled = useAuthStore((s) => s.setBiometricEnabled);
  const lockApp = useAuthStore((s) => s.lockApp);
  const clearSession = useAuthStore((s) => s.clearSession);

  const { isAvailable: biometricsAvailable, authenticate } = useBiometrics();
  const [signingOut, setSigningOut] = useState(false);

  const handleToggleBiometrics = async (nextValue: boolean) => {
    if (nextValue) {
      const ok = await authenticate('Confirm biometrics to enable app lock');
      if (!ok) return;
    }
    await setBiometricEnabled(nextValue);
  };

  const handleSignOut = (allDevices: boolean) => {
    Alert.alert(
      allDevices ? 'Sign Out All Devices' : 'Sign Out',
      allDevices
        ? 'This will revoke all active DM3 Exec mobile sessions for your account.'
        : 'Are you sure you want to sign out of DM3 Exec?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: allDevices ? 'Sign Out All' : 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            setSigningOut(true);
            await logoutApi(allDevices);
            await clearSession();
            setSigningOut(false);
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <TenantHeader
        title="Admin & Security"
        subtitle="Team management, clinic profile, complaints, and HIPAA logs"
      />

      <ScrollView
        style={{ flex: 1, backgroundColor: colors.background }}
        contentContainerStyle={styles.content}
      >
        {/* Horizontal Admin Section Switcher */}
        <ScrollView
          horizontal
          style={styles.navScroll}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.navRow}
        >
          {SECTIONS.map((s) => {
            const active = section === s.key;
            return (
              <Pressable
                key={s.key}
                style={[styles.navChip, active && styles.navChipActive]}
                onPress={() => setSection(s.key)}
              >
                <Ionicons
                  name={s.icon}
                  size={14}
                  color={active ? '#FFFFFF' : colors.textSecondary}
                />
                <Text style={[styles.navChipText, active && styles.navChipTextActive]}>
                  {s.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {section === 'alerts' ? <NotificationsPanel /> : null}
        {section === 'team' ? <TeamDirectoryPanel /> : null}
        {section === 'profile' ? <BusinessProfilePanel /> : null}
        {section === 'complaints' ? <ComplaintsPanel /> : null}
        {section === 'audit' ? <AuditLogsPanel /> : null}

        {section === 'security' ? (
          <>
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Business & Account</Text>
              <View style={styles.row}>
                <Text style={styles.rowLabel}>Clinic</Text>
                <Text style={styles.rowValue}>{business?.name ?? '—'}</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.rowLabel}>Account #</Text>
                <Text style={styles.rowValue}>#{business?.acc_no ?? '—'}</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.rowLabel}>Signed In As</Text>
                <Text style={styles.rowValue}>{user?.username ?? '—'}</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.rowLabel}>Role</Text>
                <Text style={styles.rowValue}>{(user?.role ?? '—').toUpperCase()}</Text>
              </View>
              <View style={[styles.row, styles.rowLast]}>
                <Text style={styles.rowLabel}>TOTP MFA</Text>
                <Text
                  style={[
                    styles.rowValue,
                    { color: user?.totp_enabled ? colors.success : colors.warning },
                  ]}
                >
                  {user?.totp_enabled ? 'Enabled' : 'Not Configured'}
                </Text>
              </View>
            </View>

            <View style={styles.card}>
              <Text style={styles.sectionTitle}>HIPAA Device Security</Text>

              <View style={styles.switchRow}>
                <View style={styles.switchTextWrap}>
                  <Text style={styles.switchTitle}>Biometric / PIN Lock</Text>
                  <Text style={styles.switchSub}>
                    {biometricsAvailable
                      ? 'Require Face ID, Touch ID, or device passcode when returning to the app'
                      : 'Biometric hardware not enrolled on this device'}
                  </Text>
                </View>
                <Switch
                  value={biometricEnabled}
                  onValueChange={handleToggleBiometrics}
                  disabled={!biometricsAvailable}
                  trackColor={{ false: colors.border, true: colors.primaryLight }}
                  thumbColor={biometricEnabled ? colors.primary : '#FFFFFF'}
                />
              </View>

              <View style={[styles.row, styles.rowLast]}>
                <Text style={styles.rowLabel}>Idle Auto-Lock</Text>
                <Text style={styles.rowValue}>{idleTimeoutMinutes} minutes</Text>
              </View>

              <Pressable style={styles.secondaryAction} onPress={lockApp}>
                <Ionicons name="lock-closed-outline" size={18} color={colors.primary} />
                <Text style={styles.secondaryActionText}>Lock App Now</Text>
              </Pressable>
            </View>

            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Session</Text>
              <Pressable
                style={styles.dangerAction}
                onPress={() => handleSignOut(false)}
                disabled={signingOut}
              >
                <Ionicons name="log-out-outline" size={18} color={colors.danger} />
                <Text style={styles.dangerActionText}>Sign Out</Text>
              </Pressable>
              <Pressable
                style={styles.dangerActionOutline}
                onPress={() => handleSignOut(true)}
                disabled={signingOut}
              >
                <Ionicons name="phone-portrait-outline" size={18} color={colors.danger} />
                <Text style={styles.dangerActionText}>Sign Out of All Devices</Text>
              </Pressable>
            </View>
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
  navScroll: {
    flexGrow: 0,
    flexShrink: 0,
  },
  navRow: {
    gap: spacing.sm,
    alignItems: 'center',
    paddingVertical: 2,
  },
  navChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 36,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  navChipActive: {
    backgroundColor: colors.navy,
    borderColor: colors.navy,
  },
  navChipText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  navChipTextActive: {
    color: '#FFFFFF',
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  sectionTitle: {
    ...typography.caption,
    color: colors.textMuted,
    textTransform: 'uppercase',
    fontWeight: '700',
    marginBottom: 4,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceMuted,
  },
  rowLast: {
    borderBottomWidth: 0,
  },
  rowLabel: {
    ...typography.body,
    color: colors.textSecondary,
  },
  rowValue: {
    ...typography.body,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingVertical: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceMuted,
  },
  switchTextWrap: {
    flex: 1,
    gap: 2,
  },
  switchTitle: {
    ...typography.body,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  switchSub: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  secondaryAction: {
    marginTop: spacing.xs,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.md,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.sm,
  },
  secondaryActionText: {
    color: colors.primaryDark,
    fontSize: 15,
    fontWeight: '600',
  },
  dangerAction: {
    backgroundColor: colors.dangerSoft,
    borderRadius: radius.md,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.sm,
  },
  dangerActionOutline: {
    borderWidth: 1,
    borderColor: colors.dangerSoft,
    borderRadius: radius.md,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.sm,
  },
  dangerActionText: {
    color: colors.danger,
    fontSize: 15,
    fontWeight: '600',
  },
});
