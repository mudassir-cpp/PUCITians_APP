import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';

import { AppButton } from '@/components/AppButton';
import { AppEmptyState } from '@/components/AppEmptyState';
import { AppHeader } from '@/components/AppHeader';
import { ListRow } from '@/components/ListRow';
import { Screen } from '@/components/Screen';
import { fetchNotifications, markNotificationsRead } from '@/services/api/campus';
import { useTheme } from '@/theme/ThemeProvider';

export default function NotificationsScreen() {
  const { colors } = useTheme();
  const [items, setItems] = useState<Array<{ id: string; title: string; body: string; read: boolean; resource_type: string | null; resource_id: string | null }>>([]);

  const load = useCallback(async () => {
    const data = await fetchNotifications();
    setItems(data.items);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load().catch(() => undefined);
    }, [load]),
  );

  return (
    <>
      <AppHeader title="Notifications" onBack={() => router.back()} />
      <Screen scroll padded={false}>
        <View style={{ padding: 16 }}>
          <AppButton
            label="Mark all as read"
            variant="secondary"
            onPress={async () => {
              await markNotificationsRead();
              await load();
            }}
          />
        </View>
        {items.length === 0 ? <AppEmptyState title="No notifications" body="Likes, comments, and messages will show up here." /> : null}
        {items.map((item) => (
          <View key={item.id} style={{ backgroundColor: item.read ? colors.background : colors.surface }}>
            <ListRow
              title={item.title}
              subtitle={item.body}
              onPress={() => {
                if (item.resource_type === 'post' && item.resource_id) router.push(`/posts/${item.resource_id}`);
                if (item.resource_type === 'event' && item.resource_id) router.push(`/events/${item.resource_id}`);
                if (item.resource_type === 'conversation' && item.resource_id) router.push(`/messages/${item.resource_id}`);
                if (item.resource_type === 'community' && item.resource_id) router.push(`/communities/${item.resource_id}`);
                if (item.resource_type === 'classroom' && item.resource_id) router.push(`/classroom/${item.resource_id}`);
              }}
            />
          </View>
        ))}
      </Screen>
    </>
  );
}
