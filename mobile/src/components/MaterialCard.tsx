import { StyleSheet, View } from 'react-native';

import { Radius, Spacing } from '@/theme';
import { useTheme } from '@/theme/ThemeProvider';
import type { ClassroomMaterial } from '@/types/classroom';

import { AppText } from './AppText';

export function MaterialCard({ item }: { item: ClassroomMaterial }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: colors.surfaceSecondary, borderColor: colors.border }]}>
      <AppText variant="caption" tone="secondary">
        Material
      </AppText>
      <AppText weight="semibold">{item.title}</AppText>
      <AppText tone="secondary">{item.details}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    gap: 2,
    marginBottom: Spacing.sm,
  },
});
