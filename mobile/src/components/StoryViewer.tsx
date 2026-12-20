import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Spacing } from '@/theme';
import type { EventItem } from '@/types/campus';

import { AppAvatar } from './AppAvatar';
import { AppButton } from './AppButton';
import { AppText } from './AppText';

export function StoryViewer({
  events,
  index,
  onClose,
  onChange,
  onOpen,
}: {
  events: EventItem[];
  index: number | null;
  onClose: () => void;
  onChange: (index: number) => void;
  onOpen: (id: string) => void;
}) {
  const insets = useSafeAreaInsets();
  const event = index === null ? null : events[index];
  if (!event || index === null) return null;

  return (
    <View style={[styles.screen, { paddingTop: insets.top + Spacing.sm, paddingBottom: insets.bottom + Spacing.md }]}>
        <View style={styles.progress}>
          {events.map((item, itemIndex) => (
            <View key={item.id} style={[styles.track, { backgroundColor: itemIndex <= index ? '#FFFFFF' : 'rgba(255,255,255,0.28)' }]} />
          ))}
        </View>
        <View style={styles.top}>
          <AppAvatar name={event.title} size={36} />
          <View style={styles.meta}>
            <AppText weight="semibold" style={styles.light}>
              {event.title}
            </AppText>
            <AppText variant="caption" style={styles.muted}>
              {event.organizer}
            </AppText>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Close story" onPress={onClose} style={styles.close}>
            <AppText style={styles.light}>Close</AppText>
          </Pressable>
        </View>
        <View style={styles.body}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Previous story"
            onPress={() => (index > 0 ? onChange(index - 1) : onClose())}
            style={styles.side}
          />
          <View style={styles.copy}>
            <AppText variant="caption" style={styles.muted}>
              {event.category}
              {event.featured ? ' · Featured' : ''}
            </AppText>
            <AppText variant="heading1" style={styles.light}>
              {event.title}
            </AppText>
            <AppText style={styles.light}>
              {new Date(event.starts_at).toLocaleString()} · {event.venue}
            </AppText>
            <AppText style={styles.muted}>{event.description}</AppText>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Next story"
            onPress={() => (index < events.length - 1 ? onChange(index + 1) : onClose())}
            style={styles.side}
          />
        </View>
        <AppButton label="Open event" onPress={() => onOpen(event.id)} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    ...StyleSheet.absoluteFill,
    zIndex: 20,
    backgroundColor: '#0B1220',
    paddingHorizontal: Spacing.md,
    gap: Spacing.md,
  },
  progress: { flexDirection: 'row', gap: 4 },
  track: { flex: 1, height: 3, borderRadius: 2 },
  top: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  meta: { flex: 1 },
  close: { minHeight: 44, justifyContent: 'center' },
  body: { flex: 1, flexDirection: 'row' },
  side: { width: 48 },
  copy: { flex: 1, justifyContent: 'center', gap: Spacing.sm },
  light: { color: '#FFFFFF' },
  muted: { color: '#CBD5E1' },
});
