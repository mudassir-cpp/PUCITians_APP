import { useCallback, useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../DB/lib/supabase';
import { Button, Card, Field, Muted, Screen, Title, colors } from '../../components/ui';
import { messageOf, must } from '../../lib/query';

export default function WikiScreen() {
  const { profile } = useAuth();
  const [posts, setPosts] = useState([]);
  const [mine, setMine] = useState([]);
  const [pending, setPending] = useState([]);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [message, setMessage] = useState('');

  const load = useCallback(async () => {
    if (!profile) return;
    try {
      setPosts(await must(supabase.from('wiki_posts').select('*').eq('status', 'Approved').order('created_at', { ascending: false })));
      setMine(await must(supabase.from('wiki_posts').select('*').eq('author_id', profile.id).order('created_at', { ascending: false })));
      if (profile.role === 'Admin') {
        setPending(await must(supabase.from('wiki_posts').select('*').eq('status', 'Pending').order('created_at', { ascending: false })));
      }
      setMessage('');
    } catch (err) {
      setMessage(messageOf(err));
    }
  }, [profile]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function submit() {
    if (!title.trim() || !body.trim()) {
      setMessage('Please enter a title and body.');
      return;
    }
    try {
      await must(supabase.from('wiki_posts').insert({
        author_id: profile.id,
        title: title.trim(),
        body: body.trim(),
        status: 'Pending',
      }));
      setTitle('');
      setBody('');
      setMessage('Draft sent for review.');
      await load();
    } catch (err) {
      setMessage(messageOf(err));
    }
  }

  async function setStatus(id, status) {
    try {
      await must(supabase.from('wiki_posts').update({ status }).eq('id', id));
      await must(supabase.from('activity_logs').insert({ user_id: profile.id, action: status, detail: `Wiki ${id}` }));
      await load();
    } catch (err) {
      setMessage(messageOf(err));
    }
  }

  return (
    <Screen>
      <FlatList
        data={posts}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ padding: 16 }}
        ListHeaderComponent={
          <View>
            <Title>Wiki</Title>
            {profile?.role === 'Admin' ? (
              <View>
                <Text style={{ fontWeight: '800', marginVertical: 8, color: colors.ink }}>Pending posts</Text>
                {pending.map((item) => (
                  <Card key={item.id}>
                    <Text style={{ fontWeight: '700', color: colors.ink }}>{item.title}</Text>
                    <Muted>{item.body}</Muted>
                    <Button label="Approve" tone="mint" onPress={() => setStatus(item.id, 'Approved')} />
                    <Button label="Reject" tone="danger" onPress={() => setStatus(item.id, 'Rejected')} />
                  </Card>
                ))}
              </View>
            ) : null}
            <Text style={{ fontWeight: '800', marginVertical: 8, color: colors.ink }}>Approved posts</Text>
          </View>
        }
        ListEmptyComponent={<Muted>No approved posts yet.</Muted>}
        ListFooterComponent={
          <View>
            {profile?.role === 'Student' ? (
              <View>
                <Text style={{ fontWeight: '800', marginVertical: 8, color: colors.ink }}>Write guide</Text>
                <Field placeholder="Title" value={title} onChangeText={setTitle} />
                <Field placeholder="Write your guide..." value={body} onChangeText={setBody} multiline />
                <Button label="Submit draft" onPress={submit} />
              </View>
            ) : null}
            {message ? <Muted>{message}</Muted> : null}
            <Text style={{ fontWeight: '800', marginVertical: 8, color: colors.ink }}>My drafts</Text>
            {mine.filter((item) => item.status !== 'Approved').map((item) => (
              <Card key={item.id}>
                <Text style={{ fontWeight: '700', color: colors.ink }}>{item.title}</Text>
                <Muted>{item.status}</Muted>
              </Card>
            ))}
          </View>
        }
        renderItem={({ item }) => (
          <Card>
            <Text style={{ fontWeight: '700', color: colors.ink }}>{item.title}</Text>
            <Muted>{item.body}</Muted>
          </Card>
        )}
      />
    </Screen>
  );
}
