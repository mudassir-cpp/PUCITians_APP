import { useCallback, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';

import { AppButton } from '@/components/AppButton';
import { AppErrorState } from '@/components/AppErrorState';
import { AppHeader } from '@/components/AppHeader';
import { AppLoading } from '@/components/AppLoading';
import { AppText } from '@/components/AppText';
import { CommentComposer, CommentThread } from '@/components/CommentThread';
import { PostCard } from '@/components/PostCard';
import { addComment, deleteComment, fetchComments, fetchPost, likeComment, votePoll } from '@/services/api/campus';
import { ApiError } from '@/services/api/client';
import { Spacing } from '@/theme';
import { useTheme } from '@/theme/ThemeProvider';
import type { CommentItem, Post } from '@/types/campus';

export default function PostDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [body, setBody] = useState('');
  const [replyTo, setReplyTo] = useState<CommentItem | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!id) return;
    try {
      const [nextPost, nextComments] = await Promise.all([fetchPost(id), fetchComments(id)]);
      setPost(nextPost);
      setComments(nextComments.items);
      setError(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load this post.');
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  if (error && !post) {
    return (
      <>
        <AppHeader title="Post" onBack={() => router.back()} />
        <View style={[styles.flex, { backgroundColor: colors.background }]}>
          <AppErrorState message={error} onRetry={load} />
        </View>
      </>
    );
  }

  if (!post) {
    return (
      <>
        <AppHeader title="Post" onBack={() => router.back()} />
        <AppLoading />
      </>
    );
  }

  return (
    <KeyboardAvoidingView style={[styles.flex, { backgroundColor: colors.background }]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <AppHeader title="Post" onBack={() => router.back()} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <PostCard post={post} onChange={setPost} onRemoved={() => router.back()} />
        {post.poll ? (
          <View style={styles.poll}>
            <AppText variant="heading3">Vote</AppText>
            {post.poll.options.map((option) => (
              <AppButton
                key={option.id}
                label={`${option.selected ? 'Voted: ' : ''}${option.label} (${option.votes})`}
                variant={option.selected ? 'primary' : 'secondary'}
                onPress={async () => {
                  await votePoll(post.id, [option.id]);
                  await load();
                }}
              />
            ))}
          </View>
        ) : null}
        <View style={styles.commentsHead}>
          <AppText variant="heading3">Comments</AppText>
        </View>
        {comments.length === 0 ? (
          <AppText tone="secondary" style={styles.empty}>
            No comments yet. Start the thread.
          </AppText>
        ) : (
          <CommentThread
            comments={comments}
            onProfile={(profileId) => router.push(`/profile/${profileId}`)}
            onReply={setReplyTo}
            onLike={async (comment) => {
              if (comment.liked) return;
              await likeComment(comment.id);
              await load();
            }}
            onDelete={async (comment) => {
              await deleteComment(comment.id);
              await load();
            }}
          />
        )}
      </ScrollView>
      {error ? (
        <AppText tone="danger" style={styles.error}>
          {error}
        </AppText>
      ) : null}
      <CommentComposer
        value={body}
        onChange={setBody}
        replyTo={replyTo?.author.full_name}
        onCancelReply={() => setReplyTo(null)}
        onSend={async () => {
          if (!body.trim()) return;
          try {
            await addComment(post.id, body.trim(), replyTo?.id);
            setBody('');
            setReplyTo(null);
            await load();
          } catch (err) {
            setError(err instanceof ApiError ? err.message : 'Comment was not posted.');
          }
        }}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingBottom: Spacing.lg },
  poll: { gap: Spacing.sm, padding: Spacing.md },
  commentsHead: { paddingHorizontal: Spacing.md, paddingTop: Spacing.md },
  empty: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.md },
  error: { paddingHorizontal: Spacing.md },
});
