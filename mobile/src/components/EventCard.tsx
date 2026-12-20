import { Pressable, StyleSheet, View } from 'react-native';

import { Radius, Spacing } from '@/theme';
import { useTheme } from '@/theme/ThemeProvider';
import type { EventItem } from '@/types/campus';

import { AppText } from './AppText';

export function EventCard({ event, onPress }: { event: EventItem; onPress: () => void }) {
  const { colors } = useTheme();
  const date = new Date(event.starts_at);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={event.title}
      onPress={onPress}
      style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
    >
      <View style={[styles.date, { backgroundColor: colors.primarySoft }]}>
        <AppText variant="caption" tone="primary" weight="semibold">
          {date.toLocaleString(undefined, { month: 'short' }).toUpperCase()}
        </AppText>
        <AppText variant="heading3" tone="primary">
          {date.getDate()}
        </AppText>
      </View>
      <View style={styles.copy}>
        <AppText variant="caption" tone="secondary">
          {event.category}
          {event.featured ? ' · Featured' : ''}
        </AppText>
        <AppText weight="semibold">{event.title}</AppText>
        <AppText variant="bodySmall" tone="secondary">
          {date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })} · {event.venue}
        </AppText>
        <AppText variant="caption" tone="muted">
          {event.participant_count} going
          {event.rsvp_status ? ` · ${event.rsvp_status.replace('_', ' ')}` : ''}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: Spacing.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  date: { width: 56, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center', paddingVertical: Spacing.xs },
  copy: { flex: 1, gap: 2 },
});
