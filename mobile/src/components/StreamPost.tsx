import { StyleSheet, View } from 'react-native';

import { Radius, Spacing } from '@/theme';
import { useTheme } from '@/theme/ThemeProvider';
import type { ClassroomAnnouncement } from '@/types/classroom';

import { AppAvatar } from './AppAvatar';
import { AppText } from './AppText';

export function StreamPost({ item }: { item: ClassroomAnnouncement }) {
  const { colors } = useTheme();
  const when = new Date(item.created_at);
  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={styles.row}>
        <AppAvatar name={item.author_name} size={36} />
        <View style={styles.copy}>
          <AppText weight="semibold">{item.author_name}</AppText>
          <AppText variant="caption" tone="muted">
            {when.toLocaleString(undefined, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}
          </AppText>
        </View>
      </View>
      <AppText>{item.body}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  copy: { flex: 1 },
});
