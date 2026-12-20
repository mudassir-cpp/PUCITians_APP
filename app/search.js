import { useState } from 'react';
import { FlatList, Text } from 'react-native';
import { supabase } from '../DB/lib/supabase';
import { Button, Card, Field, Muted, Screen, Title, colors } from '../components/ui';
import { messageOf, must } from '../lib/query';

export default function SearchScreen() {
  const [query, setQuery] = useState('');
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');

  async function search() {
    const q = query.trim();
    if (q.length < 2) {
      setError('Type at least 2 letters.');
      return;
    }
    try {
      const classes = await must(supabase.from('classes').select('id, title, invite_code').ilike('title', `%${q}%`).limit(20));
      const announcements = await must(supabase.from('announcements').select('id, title, class_id').ilike('title', `%${q}%`).limit(20));
      const materials = await must(supabase.from('materials').select('id, title, class_id').ilike('title', `%${q}%`).limit(20));
      setRows([
        ...classes.map((item) => ({ key: `c-${item.id}`, title: item.title, meta: item.invite_code })),
        ...announcements.map((item) => ({ key: `a-${item.id}`, title: item.title, meta: 'Announcement' })),
        ...materials.map((item) => ({ key: `m-${item.id}`, title: item.title, meta: 'Material' })),
      ]);
      setError('');
    } catch (err) {
      setError(messageOf(err));
    }
  }

  return (
    <Screen>
      <FlatList
        data={rows}
        keyExtractor={(item) => item.key}
        contentContainerStyle={{ padding: 16 }}
        ListHeaderComponent={
          <>
            <Title>Search</Title>
            <Field placeholder="Class, announcement, or material" value={query} onChangeText={setQuery} />
            <Button label="Search" onPress={search} />
            {error ? <Muted>{error}</Muted> : null}
          </>
        }
        ListEmptyComponent={<Muted>Search your classes.</Muted>}
        renderItem={({ item }) => (
          <Card>
            <Text style={{ color: colors.ink, fontWeight: '700' }}>{item.title}</Text>
            <Muted>{item.meta}</Muted>
          </Card>
        )}
      />
    </Screen>
  );
}
