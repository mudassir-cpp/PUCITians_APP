import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Plus } from 'lucide-react-native';

import { Spacing } from '@/theme';
import { useTheme } from '@/theme/ThemeProvider';
import type { EventItem } from '@/types/campus';

import { AppAvatar } from './AppAvatar';
import { AppText } from './AppText';

type Props = {
  events: EventItem[];
  onCreate: () => void;
  onOpen: (id: string) => void;
};

export function StoryRail({ events, onCreate, onOpen }: Props) {
  const { colors } = useTheme();

  return (
    <View style={[styles.wrap, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        <Pressable accessibilityRole="button" accessibilityLabel="Share a campus update" onPress={onCreate} style={styles.item}>
          <View style={[styles.ring, { borderColor: colors.border }]}>
            <View style={[styles.add, { backgroundColor: colors.primarySoft }]}>
              <Plus color={colors.primary} size={22} />
            </View>
          </View>
            <AppText variant="caption" tone="secondary" numberOfLines={2} style={styles.label}>
            Your update
          </AppText>
        </Pressable>
        {events.map((event) => (
          <Pressable
            key={event.id}
            accessibilityRole="button"
            accessibilityLabel={event.title}
            onPress={() => onOpen(event.id)}
            style={styles.item}
          >
            <View style={[styles.ring, { borderColor: colors.primary }]}>
              <AppAvatar name={event.title} size={56} />
            </View>
            <AppText variant="caption" numberOfLines={2} style={styles.label}>
              {event.title}
            </AppText>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: Spacing.sm },
  row: { paddingHorizontal: Spacing.md, gap: Spacing.sm },
  item: { width: 84, alignItems: 'center', gap: Spacing.xs },
  ring: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  add: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  label: { width: 84, textAlign: 'center' },
});
