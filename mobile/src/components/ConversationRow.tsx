import { Pressable, StyleSheet, View } from 'react-native';

import { Spacing } from '@/theme';
import { useTheme } from '@/theme/ThemeProvider';
import type { Conversation } from '@/types/campus';
import { relativeTime } from '@/utils/time';

import { AppAvatar } from './AppAvatar';
import { AppText } from './AppText';

export function ConversationRow({ conversation, onPress }: { conversation: Conversation; onPress: () => void }) {
  const { colors } = useTheme();
  const unread = conversation.unread_count > 0;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={conversation.title}
      onPress={onPress}
      style={[styles.row, { borderBottomColor: colors.border, backgroundColor: colors.surface }]}
    >
      <AppAvatar name={conversation.title} size={52} />
      <View style={styles.copy}>
        <View style={styles.top}>
          <AppText weight={unread ? 'semibold' : 'medium'} numberOfLines={1} style={styles.title}>
            {conversation.title}
          </AppText>
          <AppText variant="caption" tone="muted">
            {relativeTime(conversation.last_at)}
          </AppText>
        </View>
        <AppText variant="bodySmall" tone={unread ? 'primary' : 'secondary'} numberOfLines={1}>
          {conversation.last_message ?? 'No messages yet'}
        </AppText>
      </View>
      {unread ? (
        <View style={[styles.badge, { backgroundColor: colors.primary }]}>
          <AppText variant="caption" tone="onPrimary" weight="semibold">
            {conversation.unread_count}
          </AppText>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  copy: { flex: 1, gap: 2 },
  top: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  title: { flex: 1 },
  badge: { minWidth: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
});
