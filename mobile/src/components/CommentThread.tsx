import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Heart } from 'lucide-react-native';

import { Radius, Spacing } from '@/theme';
import { useTheme } from '@/theme/ThemeProvider';
import type { CommentItem } from '@/types/campus';
import { relativeTime } from '@/utils/time';

import { AppAvatar } from './AppAvatar';
import { AppText } from './AppText';
import { EmojiBar } from './EmojiBar';

export function CommentThread({
  comments,
  onLike,
  onReply,
  onDelete,
  onProfile,
}: {
  comments: CommentItem[];
  onLike: (comment: CommentItem) => void;
  onReply: (comment: CommentItem) => void;
  onDelete: (comment: CommentItem) => void;
  onProfile: (id: string) => void;
}) {
  const roots = comments.filter((comment) => !comment.parent_id);
  return (
    <View style={styles.list}>
      {roots.map((comment) => (
        <View key={comment.id} style={styles.block}>
          <CommentRow comment={comment} onLike={onLike} onReply={onReply} onDelete={onDelete} onProfile={onProfile} />
          {comments
            .filter((item) => item.parent_id === comment.id)
            .map((reply) => (
              <View key={reply.id} style={styles.reply}>
                <CommentRow comment={reply} onLike={onLike} onReply={onReply} onDelete={onDelete} onProfile={onProfile} reply />
              </View>
            ))}
        </View>
      ))}
    </View>
  );
}

function CommentRow({
  comment,
  onLike,
  onReply,
  onDelete,
  onProfile,
  reply,
}: {
  comment: CommentItem;
  onLike: (comment: CommentItem) => void;
  onReply: (comment: CommentItem) => void;
  onDelete: (comment: CommentItem) => void;
  onProfile: (id: string) => void;
  reply?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.row}>
      <Pressable accessibilityRole="button" accessibilityLabel={`${comment.author.full_name} profile`} onPress={() => onProfile(comment.author.id)}>
        <AppAvatar name={comment.author.full_name} size={reply ? 28 : 34} uri={comment.author.avatar_url} />
      </Pressable>
      <View style={styles.copy}>
        <View style={[styles.bubble, { backgroundColor: colors.surfaceSecondary }]}>
          <AppText variant="bodySmall" weight="semibold">
            {comment.author.full_name}
          </AppText>
          <AppText variant="bodySmall">{comment.body}</AppText>
        </View>
        <View style={styles.meta}>
          <AppText variant="caption" tone="muted">
            {relativeTime(comment.created_at)}
          </AppText>
          <Pressable accessibilityRole="button" accessibilityLabel={comment.liked ? 'Liked comment' : 'Like comment'} onPress={() => onLike(comment)}>
            <View style={styles.like}>
              <Heart color={comment.liked ? colors.danger : colors.textMuted} fill={comment.liked ? colors.danger : 'transparent'} size={14} />
              <AppText variant="caption" tone={comment.liked ? 'danger' : 'muted'}>
                {comment.like_count}
              </AppText>
            </View>
          </Pressable>
          {!reply ? (
            <Pressable accessibilityRole="button" accessibilityLabel="Reply" onPress={() => onReply(comment)}>
              <AppText variant="caption" weight="medium" tone="secondary">
                Reply
              </AppText>
            </Pressable>
          ) : null}
          {comment.mine ? (
            <Pressable accessibilityRole="button" accessibilityLabel="Delete comment" onPress={() => onDelete(comment)}>
              <AppText variant="caption" tone="danger">
                Delete
              </AppText>
            </Pressable>
          ) : null}
        </View>
      </View>
    </View>
  );
}

export function CommentComposer({
  value,
  onChange,
  onSend,
  replyTo,
  onCancelReply,
}: {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  replyTo?: string | null;
  onCancelReply?: () => void;
}) {
  const { colors } = useTheme();
  return (
    <View style={[styles.composer, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
      {replyTo ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Cancel reply" onPress={onCancelReply}>
          <AppText variant="caption" tone="secondary">
            Replying to {replyTo} · Cancel
          </AppText>
        </Pressable>
      ) : null}
      <EmojiBar onPick={(emoji) => onChange(`${value}${emoji}`)} />
      <View style={styles.composerRow}>
        <TextInput
          accessibilityLabel="Add a comment"
          placeholder="Write a comment"
          placeholderTextColor={colors.textMuted}
          value={value}
          onChangeText={onChange}
          style={[styles.input, { color: colors.textPrimary, backgroundColor: colors.surfaceSecondary }]}
        />
        <Pressable accessibilityRole="button" accessibilityLabel="Post comment" disabled={!value.trim()} onPress={onSend}>
          <AppText weight="semibold" tone={value.trim() ? 'primary' : 'muted'}>
            Post
          </AppText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: Spacing.sm, paddingHorizontal: Spacing.md, paddingVertical: Spacing.md },
  block: { gap: Spacing.xs },
  reply: { marginLeft: Spacing.xl },
  row: { flexDirection: 'row', gap: Spacing.sm },
  copy: { flex: 1, gap: 4 },
  bubble: { borderRadius: Radius.lg, paddingHorizontal: Spacing.sm, paddingVertical: Spacing.xs, gap: 2 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, paddingHorizontal: Spacing.xs },
  like: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 28 },
  composer: { borderTopWidth: StyleSheet.hairlineWidth, paddingHorizontal: Spacing.md, paddingTop: Spacing.xs, paddingBottom: Spacing.sm, gap: Spacing.xs },
  composerRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  input: {
    flex: 1,
    minHeight: 44,
    borderRadius: Radius.xl,
    paddingHorizontal: Spacing.md,
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
  },
});
