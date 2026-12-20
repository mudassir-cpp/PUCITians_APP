import { useMemo, useState } from 'react';
import { FlatList, Pressable, Text } from 'react-native';
import { Linking } from 'react-native';
import catalog from '../data/RepoCatalog.json';
import { Card, Field, Muted, Screen, Title, colors } from '../components/ui';

export default function MaterialScreen() {
  const [path, setPath] = useState('');
  const [query, setQuery] = useState('');

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length >= 2) {
      return catalog.entries
        .filter((item) => item.name.toLowerCase().includes(q) || item.path.toLowerCase().includes(q))
        .slice(0, 40);
    }
    return catalog.entries.filter((item) => (item.parent || '') === path);
  }, [path, query]);

  return (
    <Screen>
      <FlatList
        data={items}
        keyExtractor={(item) => item.path}
        contentContainerStyle={{ padding: 16 }}
        ListHeaderComponent={
          <>
            <Title>Material</Title>
            <Muted>Senior study folders. Books are not copied into the app.</Muted>
            <Field placeholder="Search material" value={query} onChangeText={setQuery} />
            {path && query.trim().length < 2 ? (
              <Pressable onPress={() => setPath(path.includes('/') ? path.slice(0, path.lastIndexOf('/')) : '')}>
                <Muted>Back to {path}</Muted>
              </Pressable>
            ) : null}
          </>
        }
        ListEmptyComponent={<Muted>Nothing matched that search.</Muted>}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => {
              if (item.kind === 'folder') setPath(item.path);
              else if (item.url) Linking.openURL(item.url);
            }}
          >
            <Card>
              <Text style={{ color: colors.ink, fontWeight: '700' }}>{item.name}</Text>
              <Muted>{item.kind}{query.trim().length >= 2 ? ` · ${item.path}` : ''}</Muted>
            </Card>
          </Pressable>
        )}
      />
    </Screen>
  );
}
