import { useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { BadgeCheck, Bookmark, Heart, MessageCircle, MoreHorizontal } from 'lucide-react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';

import { deletePost, hidePost, likePost, reportContent, savePost } from '@/services/api/campus';
import { Spacing } from '@/theme';
import { useTheme } from '@/theme/ThemeProvider';
import type { Post } from '@/types/campus';
import { relativeTime } from '@/utils/time';

import { AppAvatar } from './AppAvatar';
import { AppSheet } from './AppSheet';
import { AppText } from './AppText';
import { MediaCarousel } from './MediaCarousel';

export function PostCard({
  post,
  onChange,
  onRemoved,
}: {
  post: Post;
  onChange?: (post: Post) => void;
  onRemoved?: (id: string) => void;
}) {
  const { colors } = useTheme();
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const likeStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const [menu, setMenu] = useState(false);
  const lastTap = useRef(0);

  async function toggleLike() {
    if (!reduceMotion) {
      scale.value = withSequence(withTiming(0.82, { duration: 80 }), withSpring(1, { damping: 12, stiffness: 220 }));
    }
    const next = await likePost(post.id, !post.liked);
    onChange?.(next);
  }

  async function likeFromMedia() {
    const now = Date.now();
    if (now - lastTap.current < 280) {
      if (!post.liked) await toggleLike();
      lastTap.current = 0;
      return;
    }
    lastTap.current = now;
    setTimeout(() => {
      if (lastTap.current === now) router.push(`/posts/${post.id}`);
    }, 280);
  }

  async function toggleSave() {
    const next = await savePost(post.id, !post.saved);
    onChange?.({ ...post, saved: next.saved });
  }

  const context = post.community_name ?? post.author.department ?? 'Campus';

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${post.author.full_name} profile`}
          onPress={() => router.push(`/profile/${post.author.id}`)}
        >
          <AppAvatar name={post.author.full_name} size={42} uri={post.author.avatar_url} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Post by ${post.author.full_name}`}
          onPress={() => router.push(`/posts/${post.id}`)}
          style={styles.meta}
        >
          <View style={styles.nameRow}>
            <AppText variant="bodySmall" weight="semibold">
              {post.author.full_name}
            </AppText>
            {post.author.verified ? <BadgeCheck color={colors.primary} size={15} /> : null}
          </View>
          <AppText variant="caption" tone="muted">
            {context} · {relativeTime(post.created_at)}
          </AppText>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Post actions" onPress={() => setMenu(true)} style={styles.more}>
          <MoreHorizontal color={colors.textSecondary} size={20} />
        </Pressable>
      </View>

      <Pressable accessibilityRole="button" accessibilityLabel="Open post" onPress={() => router.push(`/posts/${post.id}`)} style={styles.body}>
        {post.post_type === 'question' ? (
          <AppText variant="caption" weight="semibold" tone="primary">
            Question
          </AppText>
        ) : null}
        {post.body ? <AppText>{post.body}</AppText> : null}
      </Pressable>

      <MediaCarousel urls={post.media_urls} onOpen={likeFromMedia} />

      {post.poll ? (
        <View style={styles.poll}>
          {post.poll.options.map((option) => {
            const total = post.poll?.options.reduce((sum, item) => sum + item.votes, 0) ?? 0;
            const width = total > 0 ? Math.round((option.votes / total) * 100) : 0;
            return (
              <Pressable
                key={option.id}
                accessibilityRole="button"
                accessibilityLabel={`${option.label}, ${option.votes} votes`}
                onPress={() => router.push(`/posts/${post.id}`)}
                style={[styles.option, { borderColor: colors.border, backgroundColor: colors.surfaceSecondary }]}
              >
                <View style={[styles.fill, { width: `${width}%`, backgroundColor: colors.primarySoft }]} />
                <AppText variant="bodySmall" weight="medium">
                  {option.label}
                </AppText>
                <AppText variant="caption" tone="secondary">
                  {option.votes}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      <View style={styles.actions}>
        <Pressable accessibilityRole="button" accessibilityLabel={post.liked ? 'Unlike' : 'Like'} onPress={toggleLike} style={styles.action}>
          <Animated.View style={likeStyle}>
            <Heart color={post.liked ? colors.danger : colors.textSecondary} fill={post.liked ? colors.danger : 'transparent'} size={20} />
          </Animated.View>
          <AppText variant="bodySmall" tone={post.liked ? 'danger' : 'secondary'}>
            {post.like_count}
          </AppText>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Comments" onPress={() => router.push(`/posts/${post.id}`)} style={styles.action}>
          <MessageCircle color={colors.textSecondary} size={20} />
          <AppText variant="bodySmall" tone="secondary">
            {post.comment_count}
          </AppText>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={post.saved ? 'Unsave' : 'Save'} onPress={toggleSave} style={styles.action}>
          <Bookmark color={post.saved ? colors.primary : colors.textSecondary} fill={post.saved ? colors.primary : 'transparent'} size={20} />
          <AppText variant="bodySmall" tone={post.saved ? 'primary' : 'secondary'}>
            {post.saved ? 'Saved' : 'Save'}
          </AppText>
        </Pressable>
      </View>

      <AppSheet
        visible={menu}
        title="Post actions"
        onClose={() => setMenu(false)}
        actions={
          post.mine
            ? [
                {
                  label: 'Delete post',
                  destructive: true,
                  onPress: async () => {
                    await deletePost(post.id);
                    onRemoved?.(post.id);
                  },
                },
              ]
            : [
                {
                  label: 'Hide post',
                  onPress: async () => {
                    await hidePost(post.id);
                    onRemoved?.(post.id);
                  },
                },
                {
                  label: 'Report post',
                  destructive: true,
                  onPress: async () => {
                    await reportContent('post', post.id, 'spam');
                  },
                },
              ]
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderBottomWidth: StyleSheet.hairlineWidth, paddingTop: Spacing.md, paddingBottom: Spacing.xs },
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, paddingHorizontal: Spacing.md },
  meta: { flex: 1, gap: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  more: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  body: { gap: Spacing.xs, paddingHorizontal: Spacing.md, paddingTop: Spacing.sm },
  poll: { gap: Spacing.xs, paddingHorizontal: Spacing.md, paddingTop: Spacing.sm },
  option: {
    minHeight: 44,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 12,
    paddingHorizontal: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  fill: { position: 'absolute', left: 0, top: 0, bottom: 0 },
  actions: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.sm, marginTop: Spacing.xs },
  action: { minHeight: 44, minWidth: 72, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: Spacing.sm },
});
