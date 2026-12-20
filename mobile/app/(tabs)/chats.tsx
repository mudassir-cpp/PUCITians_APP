import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { SquarePen } from 'lucide-react-native';

import { AppEmptyState } from '@/components/AppEmptyState';
import { AppErrorState } from '@/components/AppErrorState';
import { AppHeader } from '@/components/AppHeader';
import { AppIconButton } from '@/components/AppIconButton';
import { AppLoading } from '@/components/AppLoading';
import { ConversationRow } from '@/components/ConversationRow';
import { Screen } from '@/components/Screen';
import { fetchConversations } from '@/services/api/campus';
import { ApiError } from '@/services/api/client';
import { Radius, Spacing } from '@/theme';
import { useTheme } from '@/theme/ThemeProvider';
import type { Conversation } from '@/types/campus';

export default function ChatsScreen() {
  const { colors } = useTheme();
  const [items, setItems] = useState<Conversation[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setError(null);
    try {
      setItems(await fetchConversations());
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load chats.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  return (
    <>
      <AppHeader
        title="Chats"
        subtitle="Messages stay on the campus server"
        right={
          <AppIconButton label="New message" onPress={() => router.push('/messages/new')}>
            <SquarePen color={colors.textPrimary} size={20} />
          </AppIconButton>
        }
      />
      <Screen scroll padded={false}>
        {loading ? <AppLoading /> : null}
        {error ? (
          <View style={styles.pad}>
            <AppErrorState message={error} onRetry={load} />
          </View>
        ) : null}
        {!loading && !error && items.length === 0 ? (
          <AppEmptyState
            title="No conversations"
            body="Start a message with a classmate. It is sent only after the server confirms it."
            actionLabel="New message"
            onAction={() => router.push('/messages/new')}
          />
        ) : null}
        {!loading && items.length > 0 ? (
          <View style={[styles.list, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            {items.map((item) => (
              <ConversationRow key={item.id} conversation={item} onPress={() => router.push(`/messages/${item.id}`)} />
            ))}
          </View>
        ) : null}
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  pad: { padding: Spacing.md },
  list: {
    margin: Spacing.md,
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
});
