import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';

import { AppAvatar } from '@/components/AppAvatar';
import { AppButton } from '@/components/AppButton';
import { AppErrorState } from '@/components/AppErrorState';
import { AppHeader } from '@/components/AppHeader';
import { AppLoading } from '@/components/AppLoading';
import { AppSegment } from '@/components/AppSegment';
import { AppText } from '@/components/AppText';
import { PostCard } from '@/components/PostCard';
import { Screen } from '@/components/Screen';
import { fetchCommunity, fetchCommunityMembers, fetchCommunityPosts, joinCommunity, leaveCommunity } from '@/services/api/campus';
import { ApiError } from '@/services/api/client';
import { Spacing } from '@/theme';
import { useTheme } from '@/theme/ThemeProvider';
import type { Community, Post } from '@/types/campus';

const tabs = [
  { id: 'Posts', label: 'Posts' },
  { id: 'Members', label: 'Members' },
  { id: 'About', label: 'About' },
] as const;

export default function CommunityDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const [tab, setTab] = useState<(typeof tabs)[number]['id']>('Posts');
  const [community, setCommunity] = useState<Community | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [members, setMembers] = useState<Array<{ id: string; full_name: string; role: string; department: string | null }>>([]);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!id) return;
    try {
      const [next, nextPosts, nextMembers] = await Promise.all([fetchCommunity(id), fetchCommunityPosts(id), fetchCommunityMembers(id)]);
      setCommunity(next);
      setPosts(nextPosts.items);
      setMembers(nextMembers);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load this community.');
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  if (error) {
    return (
      <>
        <AppHeader title="Community" onBack={() => router.back()} />
        <Screen>
          <AppErrorState message={error} onRetry={load} />
        </Screen>
      </>
    );
  }
  if (!community) return <AppLoading />;

  return (
    <>
      <AppHeader title={community.name} onBack={() => router.back()} />
      <Screen scroll padded={false}>
        <View style={[styles.hero, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
          <AppAvatar name={community.name} size={64} />
          <AppText variant="heading2">{community.name}</AppText>
          <AppText tone="secondary">
            {community.category} · {community.member_count} members · {community.visibility}
          </AppText>
          <AppText>{community.description}</AppText>
          <AppButton
            label={community.joined ? 'Leave' : community.requires_approval ? 'Request to join' : 'Join'}
            variant={community.joined ? 'secondary' : 'primary'}
            onPress={async () => {
              if (community.joined) await leaveCommunity(community.id);
              else await joinCommunity(community.id);
              await load();
            }}
          />
          <AppSegment options={tabs} value={tab} onChange={setTab} />
        </View>
        {tab === 'Posts'
          ? posts.map((post) => (
              <PostCard key={post.id} post={post} onChange={(next) => setPosts((current) => current.map((item) => (item.id === next.id ? next : item)))} />
            ))
          : null}
        {tab === 'Members'
          ? members.map((member) => (
              <Pressable
                key={member.id}
                accessibilityRole="button"
                onPress={() => router.push(`/profile/${member.id}`)}
                style={[styles.member, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}
              >
                <AppAvatar name={member.full_name} size={40} />
                <View>
                  <AppText weight="medium">{member.full_name}</AppText>
                  <AppText variant="caption" tone="secondary">
                    {member.role}
                    {member.department ? ` · ${member.department}` : ''}
                  </AppText>
                </View>
              </Pressable>
            ))
          : null}
        {tab === 'About' ? (
          <View style={styles.about}>
            <AppText>{community.description}</AppText>
            <AppText tone="secondary">Rules: {community.rules ?? 'No rules published yet.'}</AppText>
            <AppText tone="secondary">Visibility: {community.visibility}</AppText>
            <AppText tone="secondary">Created {new Date(community.created_at).toLocaleDateString()}</AppText>
            <AppText variant="heading3">Administrators</AppText>
            {members
              .filter((member) => member.role === 'owner' || member.role === 'admin' || member.role === 'moderator')
              .map((member) => (
                <AppText key={member.id}>
                  {member.full_name} · {member.role}
                </AppText>
              ))}
          </View>
        ) : null}
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  hero: { gap: Spacing.sm, padding: Spacing.md, borderBottomWidth: StyleSheet.hairlineWidth },
  member: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderBottomWidth: StyleSheet.hairlineWidth },
  about: { gap: Spacing.sm, padding: Spacing.md },
});
