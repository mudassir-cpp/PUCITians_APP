import { useCallback, useState } from 'react';
import { router, useFocusEffect } from 'expo-router';

import { AppEmptyState } from '@/components/AppEmptyState';
import { AppHeader } from '@/components/AppHeader';
import { PostCard } from '@/components/PostCard';
import { Screen } from '@/components/Screen';
import { fetchSaved } from '@/services/api/campus';
import type { Post } from '@/types/campus';

export default function SavedScreen() {
  const [posts, setPosts] = useState<Post[]>([]);

  useFocusEffect(
    useCallback(() => {
      fetchSaved().then((data) => setPosts(data.posts)).catch(() => undefined);
    }, []),
  );

  return (
    <>
      <AppHeader title="Saved" onBack={() => router.back()} />
      <Screen scroll padded={false}>
        {posts.length === 0 ? <AppEmptyState title="Nothing saved" body="Saved posts appear here." /> : null}
        {posts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            onChange={(next) => setPosts((current) => current.map((item) => (item.id === next.id ? next : item)))}
            onRemoved={(id) => setPosts((current) => current.filter((item) => item.id !== id))}
          />
        ))}
      </Screen>
    </>
  );
}
