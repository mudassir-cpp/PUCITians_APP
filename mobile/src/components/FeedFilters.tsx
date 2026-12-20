import { Pressable, StyleSheet, View } from 'react-native';

import { Spacing } from '@/theme';
import { useTheme } from '@/theme/ThemeProvider';

import { AppText } from './AppText';

type Filter = { id: string; label: string };

export function FeedFilters({
  filters,
  value,
  onChange,
}: {
  filters: readonly Filter[];
  value: string;
  onChange: (id: string) => void;
}) {
  const { colors } = useTheme();

  return (
    <View style={[styles.row, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
      {filters.map((filter) => {
        const active = filter.id === value;
        return (
          <Pressable
            key={filter.id}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(filter.id)}
            style={styles.item}
          >
            <AppText variant="bodySmall" weight={active ? 'semibold' : 'medium'} tone={active ? 'primary' : 'secondary'}>
              {filter.label}
            </AppText>
            <View style={[styles.indicator, { backgroundColor: active ? colors.primary : 'transparent' }]} />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', borderBottomWidth: StyleSheet.hairlineWidth, paddingHorizontal: Spacing.sm },
  item: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', gap: 6 },
  indicator: { height: 2, width: 28, borderRadius: 1 },
});
