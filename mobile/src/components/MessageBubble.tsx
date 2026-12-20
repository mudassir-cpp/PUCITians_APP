import { StyleSheet, View } from 'react-native';

import { Radius, Spacing } from '@/theme';
import { useTheme } from '@/theme/ThemeProvider';
import type { ChatMessage } from '@/types/campus';
import { relativeTime } from '@/utils/time';

import { AppText } from './AppText';

export function MessageBubble({ message }: { message: ChatMessage }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.wrap, message.mine ? styles.mine : styles.theirs]}>
      <View
        style={[
          styles.bubble,
          message.mine
            ? { backgroundColor: colors.primary, borderBottomRightRadius: 6 }
            : { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: StyleSheet.hairlineWidth, borderBottomLeftRadius: 6 },
        ]}
      >
        {!message.mine ? (
          <AppText variant="caption" tone="muted">
            {message.sender_name}
          </AppText>
        ) : null}
        <AppText tone={message.mine ? 'onPrimary' : 'primary'}>{message.body}</AppText>
      </View>
      <AppText variant="caption" tone="muted">
        {relativeTime(message.created_at)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { maxWidth: '82%', gap: 2, marginBottom: Spacing.sm },
  mine: { alignSelf: 'flex-end', alignItems: 'flex-end' },
  theirs: { alignSelf: 'flex-start', alignItems: 'flex-start' },
  bubble: { borderRadius: Radius.lg, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, gap: 2 },
});
