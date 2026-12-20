import { useCallback, useState } from 'react';
import { FlatList, Text } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../DB/lib/supabase';
import { Button, Card, Muted, Screen, Title, colors } from '../../components/ui';
import { messageOf, must } from '../../lib/query';

export default function ReviewScreen() {
  const { profile } = useAuth();
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(0);
  const [error, setError] = useState('');
  const pageSize = 8;

  const load = useCallback(async () => {
    try {
      setPosts(await must(supabase.from('wiki_posts').select('*').eq('status', 'Pending').order('created_at', { ascending: false })));
      setError('');
    } catch (err) {
      setError(messageOf(err));
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function setStatus(id, status) {
    await must(supabase.from('wiki_posts').update({ status }).eq('id', id));
    await must(supabase.from('activity_logs').insert({ user_id: profile.id, action: status, detail: `Wiki ${id}` }));
    await load();
  }

  const pageCount = Math.max(1, Math.ceil(posts.length / pageSize));
  const visible = posts.slice(page * pageSize, page * pageSize + pageSize);

  return (
    <Screen>
      <FlatList
        data={visible}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ padding: 16 }}
        ListHeaderComponent={<><Title>Review</Title><Muted>{posts.length} pending · page {page + 1} of {pageCount}</Muted></>}
        ListEmptyComponent={<Muted>{error || 'No pending posts.'}</Muted>}
        ListFooterComponent={pageCount > 1 ? <Button label="Next page" onPress={() => setPage((value) => (value + 1) % pageCount)} /> : null}
        renderItem={({ item }) => (
          <Card>
            <Text style={{ fontWeight: '700', color: colors.ink }}>{item.title}</Text>
            <Muted>{item.body}</Muted>
            <Button label="Approve" tone="mint" onPress={() => setStatus(item.id, 'Approved')} />
            <Button label="Reject" tone="danger" onPress={() => setStatus(item.id, 'Rejected')} />
          </Card>
        )}
      />
    </Screen>
  );
}
