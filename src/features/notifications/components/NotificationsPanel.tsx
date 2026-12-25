import { Ionicons } from '@expo/vector-icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import {
  fetchNotificationsApi,
  markNotificationReadApi,
  type NotificationItem,
} from '@/api/notifications';
import { colors, radius, spacing, typography } from '@/theme/tokens';

export function NotificationsPanel() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['notifications'],
    queryFn: fetchNotificationsApi,
  });

  const markReadMutation = useMutation({
    mutationFn: markNotificationReadApi,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const handleOpen = (item: NotificationItem) => {
    if (!item.is_read) {
      markReadMutation.mutate({ id: item.id });
    }
    if (item.target_route === 'operations') router.push('/(tabs)/operations');
    else if (item.target_route === 'billing') router.push('/(tabs)/billing');
    else if (item.target_route === 'reports') router.push('/(tabs)/reports');
    else router.push('/(tabs)');
  };

  const unreadCount = query.data?.unread_count ?? 0;

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.titleRow}>
          <Text style={styles.sectionTitle}>Notification Center</Text>
          {unreadCount > 0 ? (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadBadgeText}>{unreadCount}</Text>
            </View>
          ) : null}
        </View>
        {unreadCount > 0 ? (
          <Pressable onPress={() => markReadMutation.mutate({ all: true })}>
            <Text style={styles.markAllText}>Mark All Read</Text>
          </Pressable>
        ) : null}
      </View>

      <View style={styles.hipaaNote}>
        <Ionicons name="shield-checkmark-outline" size={14} color={colors.primaryDark} />
        <Text style={styles.hipaaNoteText}>
          Zero-PHI Alerts: Push notifications never contain patient identifiers.
        </Text>
      </View>

      {query.isLoading ? (
        <ActivityIndicator color={colors.primary} style={{ paddingVertical: spacing.lg }} />
      ) : query.data && query.data.items.length > 0 ? (
        query.data.items.map((item) => (
          <Pressable
            key={item.id}
            style={[styles.row, !item.is_read && styles.rowUnread]}
            onPress={() => handleOpen(item)}
          >
            <View style={styles.rowTop}>
              <View style={styles.rowTitleWrap}>
                {!item.is_read ? <View style={styles.unreadDot} /> : null}
                <Text style={styles.itemTitle} numberOfLines={1}>
                  {item.title}
                </Text>
              </View>
              <Text style={styles.timeText}>{item.created_at ?? '—'}</Text>
            </View>
            <Text style={styles.itemBody} numberOfLines={2}>
              {item.body}
            </Text>
          </Pressable>
        ))
      ) : (
        <Text style={styles.empty}>No alerts yet. Critical clinic alerts will appear here.</Text>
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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  sectionTitle: {
    ...typography.heading,
    fontSize: 16,
    color: colors.textPrimary,
  },
  unreadBadge: {
    backgroundColor: colors.danger,
    borderRadius: radius.full,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  unreadBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  markAllText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '700',
  },
  hipaaNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
  },
  hipaaNoteText: {
    ...typography.caption,
    color: colors.primaryDark,
    flex: 1,
  },
  row: {
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.surfaceMuted,
    gap: 4,
  },
  rowUnread: {
    backgroundColor: colors.background,
    borderColor: colors.primarySoft,
  },
  rowTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  rowTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
  },
  itemTitle: {
    ...typography.body,
    fontWeight: '700',
    color: colors.textPrimary,
    flex: 1,
  },
  timeText: {
    fontSize: 11,
    color: colors.textMuted,
  },
  itemBody: {
    ...typography.caption,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  empty: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
    paddingVertical: spacing.md,
  },
});
