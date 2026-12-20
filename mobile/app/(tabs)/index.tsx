import { useCallback, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { router, useFocusEffect } from 'expo-router';
import { Bell, Search } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppEmptyState } from '@/components/AppEmptyState';
import { AppErrorState } from '@/components/AppErrorState';
import { AppIconButton } from '@/components/AppIconButton';
import { AppLoading } from '@/components/AppLoading';
import { AppText } from '@/components/AppText';
import { FeedComposer } from '@/components/FeedComposer';
import { FeedFilters } from '@/components/FeedFilters';
import { PostCard } from '@/components/PostCard';
import { StoryRail } from '@/components/StoryRail';
import { StoryViewer } from '@/components/StoryViewer';
import { fetchEvents, fetchFeed, fetchNotifications } from '@/services/api/campus';
import { ApiError } from '@/services/api/client';
import { useAuthStore } from '@/store/auth';
import { Spacing } from '@/theme';
import { useTheme } from '@/theme/ThemeProvider';
import type { EventItem, Post } from '@/types/campus';

const filters = [
  { id: 'for_you', label: 'For You' },
  { id: 'following', label: 'Following' },
  { id: 'communities', label: 'Communities' },
] as const;

export default function HomeScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const name = useAuthStore((state) => state.user?.full_name ?? 'You');
  const [filter, setFilter] = useState<(typeof filters)[number]['id']>('for_you');
  const [posts, setPosts] = useState<Post[]>([]);
  const [highlights, setHighlights] = useState<EventItem[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [storyIndex, setStoryIndex] = useState<number | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const [feed, notifications, events] = await Promise.all([
        fetchFeed(filter),
        fetchNotifications(),
        fetchEvents(),
      ]);
      setPosts(feed.items);
      setNextCursor(feed.next_cursor);
      setUnread(notifications.unread_count);
      setHighlights(events.items.slice(0, 8));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load the feed.');
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      load();
    }, [load]),
  );

  async function loadMore() {
    if (!nextCursor || loadingMore) return;
    setLoadingMore(true);
    try {
      const feed = await fetchFeed(filter, nextCursor);
      setPosts((current) => [...current, ...feed.items]);
      setNextCursor(feed.next_cursor);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load more posts.');
    } finally {
      setLoadingMore(false);
    }
  }

  const header = (
    <View>
      <StoryRail
        events={highlights}
        onCreate={() => router.push('/posts/create')}
        onOpen={(id) => setStoryIndex(Math.max(0, highlights.findIndex((event) => event.id === id)))}
      />
      <FeedComposer
        name={name}
        onCompose={() => router.push('/posts/create')}
        onPhoto={() => router.push('/posts/create?type=photo')}
        onPoll={() => router.push('/posts/create?type=poll')}
        onQuestion={() => router.push('/posts/create?type=question')}
      />
      <FeedFilters filters={filters} value={filter} onChange={(id) => setFilter(id as (typeof filters)[number]['id'])} />
      {loading && posts.length === 0 ? (
        <View style={styles.state}>
          <AppLoading label="Loading feed" />
        </View>
      ) : null}
      {error ? (
        <View style={styles.state}>
          <AppErrorState message={error} onRetry={load} />
        </View>
      ) : null}
    </View>
  );

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + Spacing.xs, backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <View>
          <AppText variant="caption" tone="secondary" weight="medium">
            PUCIT
          </AppText>
          <AppText variant="heading2">Classroom</AppText>
        </View>
        <View style={styles.headerActions}>
          <AppIconButton label="Search" onPress={() => router.push('/search')}>
            <Search color={colors.textPrimary} size={22} />
          </AppIconButton>
          <AppIconButton label="Notifications" badge={unread} onPress={() => router.push('/notifications')}>
            <Bell color={colors.textPrimary} size={22} />
          </AppIconButton>
        </View>
      </View>
      <FlashList
        data={posts}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor={colors.primary} />}
        onEndReached={loadMore}
        onEndReachedThreshold={0.4}
        ListHeaderComponent={header}
        ListEmptyComponent={
          !loading && !error ? (
            <View style={styles.state}>
              <AppEmptyState
                title="No posts yet"
                body="Be the first to share what is happening on campus."
                actionLabel="Create post"
                onAction={() => router.push('/posts/create')}
              />
            </View>
          ) : null
        }
        ListFooterComponent={loadingMore ? <AppLoading label="Loading more" /> : <View style={styles.footer} />}
        renderItem={({ item }) => (
          <PostCard
            post={item}
            onChange={(next) => setPosts((current) => current.map((entry) => (entry.id === next.id ? next : entry)))}
            onRemoved={(id) => setPosts((current) => current.filter((entry) => entry.id !== id))}
          />
        )}
      />
      <StoryViewer
        events={highlights}
        index={storyIndex}
        onClose={() => setStoryIndex(null)}
        onChange={setStoryIndex}
        onOpen={(id) => {
          setStoryIndex(null);
          router.push(`/events/${id}`);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerActions: { flexDirection: 'row', alignItems: 'center' },
  content: { paddingBottom: Spacing.lg },
  state: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.lg, minHeight: 160 },
  footer: { height: Spacing.lg },
});
