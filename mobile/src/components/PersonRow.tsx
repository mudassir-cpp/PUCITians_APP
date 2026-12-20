import { StyleSheet, View } from 'react-native';

import { Spacing } from '@/theme';
import { useTheme } from '@/theme/ThemeProvider';
import type { ClassroomPerson } from '@/types/classroom';

import { AppAvatar } from './AppAvatar';
import { AppText } from './AppText';

export function PersonRow({ person }: { person: ClassroomPerson }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.row, { borderBottomColor: colors.border }]}>
      <AppAvatar name={person.full_name} uri={person.avatar_url} size={40} />
      <View style={styles.copy}>
        <AppText weight="medium">{person.full_name}</AppText>
        <AppText variant="caption" tone="secondary">
          {person.role === 'teacher' ? 'Teacher' : 'Student'}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  copy: { flex: 1 },
});
