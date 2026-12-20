import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { AppHeader } from '@/components/AppHeader';
import { AppSegment } from '@/components/AppSegment';
import { AppText } from '@/components/AppText';
import { ListRow } from '@/components/ListRow';
import { Screen } from '@/components/Screen';
import { fetchPrivacy, updatePrivacy } from '@/services/api/campus';
import { useUiStore, type Appearance } from '@/store/ui';
import { Radius, Spacing } from '@/theme';
import { useTheme } from '@/theme/ThemeProvider';

const appearances = [
  { id: 'system', label: 'System' },
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
] as const;

export default function SettingsScreen() {
  const appearance = useUiStore((state) => state.appearance);
  const setAppearance = useUiStore((state) => state.setAppearance);
  const { colors } = useTheme();
  const [privacy, setPrivacy] = useState<Record<string, string | boolean> | null>(null);

  useEffect(() => {
    fetchPrivacy().then(setPrivacy).catch(() => undefined);
  }, []);

  async function save(patch: Record<string, string | boolean>) {
    const next = await updatePrivacy(patch);
    setPrivacy(next as Record<string, string | boolean>);
  }

  return (
    <>
      <AppHeader title="Settings" onBack={() => router.back()} />
      <Screen scroll>
        <AppText variant="heading3">Privacy</AppText>
        <View style={[styles.group, { backgroundColor: colors.surface }]}>
          <ListRow
            title="Profile visibility"
            subtitle={privacy?.profile_visibility === 'followers' ? 'Followers' : 'Campus'}
            onPress={() => save({ profile_visibility: privacy?.profile_visibility === 'followers' ? 'campus' : 'followers' })}
          />
          <ListRow
            title="Who can message you"
            subtitle={privacy?.message_permission === 'followers' ? 'Followers' : 'Campus'}
            onPress={() => save({ message_permission: privacy?.message_permission === 'followers' ? 'campus' : 'followers' })}
          />
          <ListRow
            title="Online status"
            subtitle={privacy?.show_online_status ? 'Visible' : 'Hidden'}
            onPress={() => save({ show_online_status: !privacy?.show_online_status })}
          />
          <ListRow
            title="Roll number"
            subtitle={privacy?.show_roll_number ? 'Shown on your profile' : 'Private'}
            onPress={() => save({ show_roll_number: !privacy?.show_roll_number })}
          />
          <ListRow
            title="Academic details"
            subtitle={privacy?.show_academic_info ? 'Visible to others' : 'Hidden from others'}
            onPress={() => save({ show_academic_info: !privacy?.show_academic_info })}
          />
        </View>
        <AppText variant="heading3" style={styles.heading}>
          Appearance
        </AppText>
        <AppSegment options={appearances} value={appearance} onChange={(value) => setAppearance(value as Appearance)} />
        <View style={styles.help}>
          <AppText variant="heading3">Help</AppText>
          <AppText tone="secondary">Report a problem from a post, or contact the campus admin account.</AppText>
          <AppText tone="secondary">Roll numbers and email addresses stay private unless you choose to share them.</AppText>
        </View>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  group: { borderRadius: Radius.lg, overflow: 'hidden', marginTop: Spacing.sm, marginBottom: Spacing.lg },
  heading: { marginBottom: Spacing.sm },
  help: { gap: Spacing.xs, marginTop: Spacing.lg },
});
