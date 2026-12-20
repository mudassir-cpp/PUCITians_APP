import { Pressable, StyleSheet, View } from 'react-native';

import { Radius, Spacing } from '@/theme';
import { useTheme } from '@/theme/ThemeProvider';
import type { Community } from '@/types/campus';

import { AppAvatar } from './AppAvatar';
import { AppButton } from './AppButton';
import { AppText } from './AppText';

export function CommunityCard({
  community,
  onOpen,
  onJoin,
}: {
  community: Community;
  onOpen: () => void;
  onJoin: () => void;
}) {
  const { colors } = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Pressable accessibilityRole="button" accessibilityLabel={community.name} onPress={onOpen} style={styles.row}>
        <AppAvatar name={community.name} size={48} />
        <View style={styles.copy}>
          <AppText weight="semibold">{community.name}</AppText>
          <AppText variant="caption" tone="secondary">
            {community.category} · {community.member_count} {community.member_count === 1 ? 'member' : 'members'}
          </AppText>
          <AppText variant="bodySmall" tone="secondary" numberOfLines={2}>
            {community.description}
          </AppText>
        </View>
      </Pressable>
      <AppButton
        label={community.joined ? 'Joined' : community.requires_approval ? 'Request' : 'Join'}
        variant={community.joined ? 'secondary' : 'primary'}
        disabled={community.joined}
        onPress={onJoin}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: StyleSheet.hairlineWidth, borderRadius: Radius.lg, padding: Spacing.md, gap: Spacing.sm },
  row: { flexDirection: 'row', gap: Spacing.sm },
  copy: { flex: 1, gap: 2 },
});
