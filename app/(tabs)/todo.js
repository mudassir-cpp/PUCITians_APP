import { useCallback, useState } from 'react';
import { FlatList, Text } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../DB/lib/supabase';
import { Card, Muted, Screen, Title, colors } from '../../components/ui';
import { formatCampus } from '../../lib/roll';
import { messageOf, must } from '../../lib/query';

export default function TodoScreen() {
  const { profile } = useAuth();
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');

  useFocusEffect(useCallback(() => {
    async function load() {
      try {
        const links = await must(supabase.from('enrollments').select('class_id').eq('student_id', profile.id));
        const ids = links.map((item) => item.class_id);
        if (!ids.length) {
          setItems([]);
          return;
        }
        const assignments = await must(supabase.from('assignments').select('*, classes(title)').in('class_id', ids).order('due_at'));
        const quizzes = await must(supabase.from('quizzes').select('id, title, due_at, class_id, classes(title)').in('class_id', ids).order('due_at'));
        const announcements = await must(supabase.from('announcements').select('*, classes(title)').in('class_id', ids).order('created_at', { ascending: false }).limit(20));
        setItems([
          ...assignments.map((item) => ({ ...item, kind: 'Assignment' })),
          ...quizzes.map((item) => ({ ...item, kind: 'Quiz' })),
          ...announcements.map((item) => ({ ...item, kind: 'Announcement', due_at: item.created_at })),
        ]);
        setError('');
      } catch (err) {
        setError(messageOf(err));
      }
    }
    if (profile) load();
  }, [profile]));

  return (
    <Screen>
      <FlatList
        data={items}
        keyExtractor={(item) => `${item.kind}-${item.id}`}
        contentContainerStyle={{ padding: 16 }}
        ListHeaderComponent={<Title>To-do</Title>}
        ListEmptyComponent={<Muted>{error || 'Nothing due yet.'}</Muted>}
        renderItem={({ item }) => (
          <Card>
            <Text style={{ color: colors.accent, fontWeight: '800' }}>{item.kind}</Text>
            <Text style={{ color: colors.ink, fontWeight: '700', marginTop: 4 }}>{item.title}</Text>
            <Muted>{item.classes?.title} · {formatCampus(item.due_at)}</Muted>
          </Card>
        )}
      />
    </Screen>
  );
}
