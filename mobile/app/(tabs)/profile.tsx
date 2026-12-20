import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { BadgeCheck, Bookmark, Briefcase, Settings, ShoppingBag, ShieldCheck, Search } from 'lucide-react-native';

import { AppAvatar } from '@/components/AppAvatar';
import { AppButton } from '@/components/AppButton';
import { AppHeader } from '@/components/AppHeader';
import { AppText } from '@/components/AppText';
import { ListRow } from '@/components/ListRow';
import { Screen } from '@/components/Screen';
import { fetchProfile } from '@/services/api/campus';
import { useAuthStore } from '@/store/auth';
import { Radius, Spacing } from '@/theme';
import { useTheme } from '@/theme/ThemeProvider';
import type { Profile } from '@/types/campus';

export default function ProfileScreen() {
  const signOut = useAuthStore((state) => state.signOut);
  const { colors } = useTheme();
  const [profile, setProfile] = useState<Profile | null>(null);

  useFocusEffect(
    useCallback(() => {
      fetchProfile().then(setProfile).catch(() => undefined);
    }, []),
  );

  async function onSignOut() {
    await signOut();
    router.replace('/(auth)/welcome');
  }

  const verified = profile?.verification_status === 'verified';

  return (
    <>
      <AppHeader title="Profile" />
      <Screen scroll padded={false}>
        <View style={[styles.hero, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
          <AppAvatar name={profile?.full_name ?? 'You'} size={84} />
          <View style={styles.nameRow}>
            <AppText variant="heading2">{profile?.full_name ?? 'Your profile'}</AppText>
            {verified ? <BadgeCheck color={colors.primary} size={18} /> : null}
          </View>
          <AppText tone="secondary">
            {profile?.department ?? 'Department not set'} · {profile?.degree_program ?? 'Program not set'}
          </AppText>
          {profile?.bio ? <AppText>{profile.bio}</AppText> : null}
          <AppText variant="caption" tone="muted">
            {profile?.follower_count ?? 0} followers · Roll number stays private unless you share it.
          </AppText>
          <View style={styles.actions}>
            <View style={styles.action}>
              <AppButton label="Edit profile" onPress={() => router.push('/profile/edit')} />
            </View>
            <View style={styles.action}>
              <AppButton label="Verify" variant="secondary" onPress={() => router.push('/profile/verify')} />
            </View>
          </View>
        </View>
        <View style={[styles.group, { backgroundColor: colors.surface }]}>
          <ListRow title="Saved" subtitle="Posts you bookmarked" leading={<Bookmark color={colors.primary} size={20} />} onPress={() => router.push('/saved')} />
          <ListRow title="Lost and found" leading={<Search color={colors.primary} size={20} />} onPress={() => router.push('/lost-found')} />
          <ListRow title="Marketplace" subtitle="No payments in this app" leading={<ShoppingBag color={colors.primary} size={20} />} onPress={() => router.push('/marketplace')} />
          <ListRow title="Opportunities" leading={<Briefcase color={colors.primary} size={20} />} onPress={() => router.push('/opportunities')} />
          <ListRow title="University verification" subtitle={verified ? 'Verified' : profile?.verification_status ?? 'Unverified'} leading={<ShieldCheck color={colors.primary} size={20} />} onPress={() => router.push('/profile/verify')} />
          <ListRow title="Settings and privacy" leading={<Settings color={colors.primary} size={20} />} onPress={() => router.push('/settings')} />
        </View>
        <View style={styles.logout}>
          <AppButton label="Log out" variant="ghost" onPress={onSignOut} />
        </View>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: Spacing.xs, padding: Spacing.lg, borderBottomWidth: StyleSheet.hairlineWidth },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: Spacing.sm },
  actions: { flexDirection: 'row', gap: Spacing.sm, alignSelf: 'stretch', marginTop: Spacing.sm },
  action: { flex: 1 },
  group: { marginTop: Spacing.md, marginHorizontal: Spacing.md, borderRadius: Radius.lg, overflow: 'hidden' },
  logout: { padding: Spacing.md },
});
