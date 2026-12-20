import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';

import { AppAvatar } from '@/components/AppAvatar';
import { AppButton } from '@/components/AppButton';
import { AppHeader } from '@/components/AppHeader';
import { AppLoading } from '@/components/AppLoading';
import { AppText } from '@/components/AppText';
import { Screen } from '@/components/Screen';
import { blockUser, fetchProfile, followUser, openConversation, reportContent } from '@/services/api/campus';
import { Spacing } from '@/theme';
import type { Profile } from '@/types/campus';

export default function OtherProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [blocked, setBlocked] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (id) fetchProfile(id).then(setProfile).catch(() => undefined);
    }, [id]),
  );

  if (!profile) return <AppLoading />;

  return (
    <>
      <AppHeader title={profile.full_name} onBack={() => router.back()} />
      <Screen scroll>
        <View style={styles.hero}>
          <AppAvatar name={profile.full_name} size={84} />
          <AppText variant="heading2">{profile.full_name}</AppText>
          <AppText tone="secondary">{profile.department ?? 'PUCIT'}</AppText>
          {profile.bio ? <AppText>{profile.bio}</AppText> : null}
          <AppText tone="secondary">{profile.follower_count} followers</AppText>
        </View>
        <View style={styles.actions}>
          <AppButton
            label={profile.following ? 'Unfollow' : 'Follow'}
            onPress={async () => {
              await followUser(profile.id, !profile.following);
              setProfile(await fetchProfile(profile.id));
            }}
          />
          <AppButton
            label="Message"
            variant="secondary"
            onPress={async () => {
              const conversation = await openConversation(profile.id);
              router.push(`/messages/${conversation.id}`);
            }}
          />
          <AppButton label="Report account" variant="ghost" onPress={() => reportContent('account', profile.id, 'spam')} />
          <AppButton
            label={blocked ? 'Blocked' : 'Block'}
            variant="ghost"
            onPress={async () => {
              await blockUser(profile.id, true);
              setBlocked(true);
            }}
          />
        </View>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: Spacing.xs, marginBottom: Spacing.lg },
  actions: { gap: Spacing.sm },
});
