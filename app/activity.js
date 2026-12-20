import { useCallback, useState } from 'react';
import { FlatList, Text } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { supabase } from '../DB/lib/supabase';
import { Card, Muted, Screen, Title, colors } from '../components/ui';
import { formatCampus } from '../lib/roll';
import { messageOf, must } from '../lib/query';

export default function ActivityScreen() {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');

  useFocusEffect(useCallback(() => {
    async function load() {
      try {
        setRows(await must(supabase.from('activity_logs').select('*').order('created_at', { ascending: false }).limit(50)));
        setError('');
      } catch (err) {
        setError(messageOf(err));
      }
    }
    load();
  }, []));

  return (
    <Screen>
      <FlatList
        data={rows}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ padding: 16 }}
        ListHeaderComponent={<Title>Activity</Title>}
        ListEmptyComponent={<Muted>{error || 'No activity yet.'}</Muted>}
        renderItem={({ item }) => (
          <Card>
            <Text style={{ color: colors.ink, fontWeight: '700' }}>{item.action}</Text>
            <Muted>{item.detail} · {formatCampus(item.created_at)}</Muted>
          </Card>
        )}
      />
    </Screen>
  );
}
