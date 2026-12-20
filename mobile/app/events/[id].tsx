import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';

import { AppErrorState } from '@/components/AppErrorState';
import { AppHeader } from '@/components/AppHeader';
import { AppLoading } from '@/components/AppLoading';
import { AppButton } from '@/components/AppButton';
import { AppText } from '@/components/AppText';
import { Screen } from '@/components/Screen';
import { fetchEvent, rsvpEvent } from '@/services/api/campus';
import { ApiError } from '@/services/api/client';
import { Radius, Spacing } from '@/theme';
import { useTheme } from '@/theme/ThemeProvider';
import type { EventItem } from '@/types/campus';

export default function EventDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const [event, setEvent] = useState<EventItem | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!id) return;
    try {
      setEvent(await fetchEvent(id));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load this event.');
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  if (error) {
    return (
      <>
        <AppHeader title="Event" onBack={() => router.back()} />
        <Screen>
          <AppErrorState message={error} onRetry={load} />
        </Screen>
      </>
    );
  }
  if (!event) return <AppLoading />;

  const date = new Date(event.starts_at);

  return (
    <>
      <AppHeader title="Event" onBack={() => router.back()} />
      <Screen scroll>
        <View style={[styles.hero, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <AppText variant="caption" tone="primary" weight="semibold">
            {event.category}
            {event.featured ? ' · Featured' : ''}
          </AppText>
          <AppText variant="heading1">{event.title}</AppText>
          <AppText tone="secondary">
            {date.toLocaleString()} · {event.venue}
          </AppText>
          <AppText tone="secondary">
            {event.organizer} · {event.participant_count} going
          </AppText>
        </View>
        <AppText>{event.description}</AppText>
        {event.instructions ? <AppText tone="secondary">{event.instructions}</AppText> : null}
        <View style={styles.rsvp}>
          {(['going', 'interested', 'not_going'] as const).map((status) => (
            <AppButton
              key={status}
              label={event.rsvp_status === status ? `Selected: ${status.replace('_', ' ')}` : status.replace('_', ' ')}
              variant={event.rsvp_status === status ? 'primary' : 'secondary'}
              onPress={async () => setEvent(await rsvpEvent(event.id, status))}
            />
          ))}
        </View>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  hero: { gap: Spacing.xs, borderWidth: StyleSheet.hairlineWidth, borderRadius: Radius.lg, padding: Spacing.md, marginBottom: Spacing.md },
  rsvp: { gap: Spacing.sm, marginTop: Spacing.md },
});
