import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Plus } from 'lucide-react-native';

import { AppEmptyState } from '@/components/AppEmptyState';
import { AppErrorState } from '@/components/AppErrorState';
import { AppHeader } from '@/components/AppHeader';
import { AppIconButton } from '@/components/AppIconButton';
import { AppInput } from '@/components/AppInput';
import { AppLoading } from '@/components/AppLoading';
import { AppSegment } from '@/components/AppSegment';
import { AppText } from '@/components/AppText';
import { CommunityCard } from '@/components/CommunityCard';
import { EventCard } from '@/components/EventCard';
import { Screen } from '@/components/Screen';
import { fetchCommunities, fetchEvents, joinCommunity } from '@/services/api/campus';
import { ApiError } from '@/services/api/client';
import { Spacing } from '@/theme';
import { useTheme } from '@/theme/ThemeProvider';
import type { Community, EventItem } from '@/types/campus';

export default function CommunitiesScreen() {
  const { colors } = useTheme();
  const [pane, setPane] = useState<'groups' | 'events'>('groups');
  const [query, setQuery] = useState('');
  const [mine, setMine] = useState<Community[]>([]);
  const [discover, setDiscover] = useState<Community[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [eventScope, setEventScope] = useState<'all' | 'mine'>('all');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      if (pane === 'events') {
        const page = await fetchEvents(eventScope === 'mine');
        setEvents(page.items);
      } else {
        const [joined, all] = await Promise.all([
          fetchCommunities('mine', query.trim() || undefined),
          fetchCommunities(undefined, query.trim() || undefined),
        ]);
        const joinedIds = new Set(joined.items.map((item) => item.id));
        setMine(joined.items);
        setDiscover(all.items.filter((item) => !joinedIds.has(item.id)));
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load this page.');
    } finally {
      setLoading(false);
    }
  }, [eventScope, pane, query]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const visibleDiscover = useMemo(() => discover, [discover]);

  return (
    <>
      <AppHeader
        title="Communities"
        subtitle={pane === 'events' ? 'Campus events' : 'Groups and events'}
        right={
          <AppIconButton
            label={pane === 'events' ? 'Create event' : 'Create community'}
            onPress={() => router.push(pane === 'events' ? '/events/create' : '/communities/create')}
          >
            <Plus color={colors.textPrimary} size={22} />
          </AppIconButton>
        }
      />
      <Screen scroll>
        <AppSegment
          options={[
            { id: 'groups', label: 'Groups' },
            { id: 'events', label: 'Events' },
          ]}
          value={pane}
          onChange={setPane}
        />
        {pane === 'groups' ? (
          <View style={styles.block}>
            <AppInput label="Search groups" value={query} onChangeText={setQuery} onSubmitEditing={load} />
          </View>
        ) : (
          <View style={styles.block}>
            <AppSegment
              options={[
                { id: 'all', label: 'Campus' },
                { id: 'mine', label: 'My events' },
              ]}
              value={eventScope}
              onChange={setEventScope}
            />
          </View>
        )}
        {loading ? <AppLoading /> : null}
        {error ? <AppErrorState message={error} onRetry={load} /> : null}
        {pane === 'groups' && !loading && !error ? (
          <>
            <View style={styles.section}>
              <AppText variant="heading3">My groups</AppText>
              {mine.length === 0 ? (
                <AppEmptyState title="No groups yet" body="Join a group below and it will stay on this list." />
              ) : null}
              {mine.map((item) => (
                <CommunityCard
                  key={item.id}
                  community={item}
                  onOpen={() => router.push(`/communities/${item.id}`)}
                  onJoin={async () => {
                    await joinCommunity(item.id);
                    await load();
                  }}
                />
              ))}
            </View>
            <View style={styles.section}>
              <AppText variant="heading3">Discover</AppText>
              {visibleDiscover.length === 0 ? (
                <AppEmptyState title="Nothing new" body="Groups you have not joined will show up here." />
              ) : null}
              {visibleDiscover.map((item) => (
                <CommunityCard
                  key={item.id}
                  community={item}
                  onOpen={() => router.push(`/communities/${item.id}`)}
                  onJoin={async () => {
                    await joinCommunity(item.id);
                    await load();
                  }}
                />
              ))}
            </View>
          </>
        ) : null}
        {pane === 'events' && !loading && !error ? (
          <View style={styles.section}>
            {events.length === 0 ? (
              <AppEmptyState title="No events yet" body="Campus events will appear here when they are published." />
            ) : null}
            {events.map((item) => (
              <EventCard key={item.id} event={item} onPress={() => router.push(`/events/${item.id}`)} />
            ))}
          </View>
        ) : null}
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  block: { marginTop: Spacing.md },
  section: { gap: Spacing.sm, marginTop: Spacing.lg },
});
