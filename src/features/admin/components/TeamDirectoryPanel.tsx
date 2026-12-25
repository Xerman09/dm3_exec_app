import { Ionicons } from '@expo/vector-icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';

import { fetchStaffUsers, type StaffUserItem, updateStaffStatus } from '@/api/admin';
import { colors, radius, spacing, typography } from '@/theme/tokens';

export function TeamDirectoryPanel() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');

  const usersQuery = useQuery({
    queryKey: ['admin', 'users', search.trim()],
    queryFn: () => fetchStaffUsers({ search: search.trim() || undefined }),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, nextStatus }: { id: number; nextStatus: 'active' | 'inactive' }) =>
      updateStaffStatus(id, nextStatus),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
    },
    onError: (err) => {
      Alert.alert('Action Failed', err instanceof Error ? err.message : 'Unable to update status.');
    },
  });

  const handleToggle = (user: StaffUserItem) => {
    const nextStatus = user.status === 'active' ? 'inactive' : 'active';
    Alert.alert(
      `${nextStatus === 'active' ? 'Activate' : 'Deactivate'} Staff Account`,
      `Set ${user.username} to ${nextStatus.toUpperCase()}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          style: nextStatus === 'inactive' ? 'destructive' : 'default',
          onPress: () => statusMutation.mutate({ id: user.id, nextStatus }),
        },
      ],
    );
  };

  return (
    <View style={styles.wrap}>
      {usersQuery.data ? (
        <View style={styles.summaryRow}>
          <View style={styles.pill}>
            <Text style={styles.pillVal}>{usersQuery.data.summary.total}</Text>
            <Text style={styles.pillLbl}>Total</Text>
          </View>
          <View style={styles.pill}>
            <Text style={[styles.pillVal, { color: colors.success }]}>
              {usersQuery.data.summary.active}
            </Text>
            <Text style={styles.pillLbl}>Active</Text>
          </View>
          <View style={styles.pill}>
            <Text style={[styles.pillVal, { color: colors.textMuted }]}>
              {usersQuery.data.summary.inactive}
            </Text>
            <Text style={styles.pillLbl}>Inactive</Text>
          </View>
        </View>
      ) : null}

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Clinic Staff Directory</Text>

        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={18} color={colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search username, name, or role..."
            placeholderTextColor={colors.textMuted}
            value={search}
            onChangeText={setSearch}
            autoCapitalize="none"
          />
        </View>

        {usersQuery.isLoading ? (
          <ActivityIndicator color={colors.primary} style={{ paddingVertical: spacing.lg }} />
        ) : usersQuery.data && usersQuery.data.users.length > 0 ? (
          usersQuery.data.users.map((u) => (
            <View key={u.id} style={styles.userRow}>
              <View style={styles.userInfo}>
                <View style={styles.nameLine}>
                  <Text style={styles.username}>{u.username}</Text>
                  <View style={styles.roleTag}>
                    <Text style={styles.roleTagText}>{u.role}</Text>
                  </View>
                  {u.totp_enabled ? (
                    <Ionicons name="shield-checkmark" size={14} color={colors.success} />
                  ) : null}
                </View>
                {u.full_name ? <Text style={styles.meta}>{u.full_name}</Text> : null}
                <Text style={styles.lastLogin}>
                  Last login: {u.last_login ?? 'Never'}
                  {u.is_self ? ' · (You)' : ''}
                </Text>
              </View>
              <Switch
                value={u.status === 'active'}
                onValueChange={() => handleToggle(u)}
                disabled={u.is_self || statusMutation.isPending}
                trackColor={{ false: colors.border, true: colors.primaryLight }}
                thumbColor={u.status === 'active' ? colors.primary : '#FFFFFF'}
              />
            </View>
          ))
        ) : (
          <Text style={styles.empty}>No staff accounts found.</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.md,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  pill: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  pillVal: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  pillLbl: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  card: {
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
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.surfaceMuted,
    gap: spacing.sm,
  },
  userInfo: {
    flex: 1,
    gap: 2,
  },
  nameLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  username: {
    ...typography.body,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  roleTag: {
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.full,
  },
  roleTagText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  meta: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  lastLogin: {
    fontSize: 11,
    color: colors.textMuted,
  },
  empty: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
    paddingVertical: spacing.md,
  },
});
