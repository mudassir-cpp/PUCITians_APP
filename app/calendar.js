import { useCallback, useState } from 'react';
import { FlatList, Text } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../DB/lib/supabase';
import { Card, Muted, Screen, Title, colors } from '../components/ui';
import { formatCampus } from '../lib/roll';
import { messageOf, must } from '../lib/query';

export default function CalendarScreen() {
  const { profile } = useAuth();
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');

  useFocusEffect(useCallback(() => {
    async function load() {
      try {
        let ids = [];
        if (profile.role === 'Student') {
          const links = await must(supabase.from('enrollments').select('class_id').eq('student_id', profile.id));
          ids = links.map((item) => item.class_id);
        } else if (profile.role === 'Teacher') {
          const classes = await must(supabase.from('classes').select('id').eq('teacher_id', profile.id));
          ids = classes.map((item) => item.id);
        } else {
          const classes = await must(supabase.from('classes').select('id').eq('is_archived', false));
          ids = classes.map((item) => item.id);
        }
        if (!ids.length) {
          setItems([]);
          return;
        }
        const assignments = await must(supabase.from('assignments').select('id, title, due_at, classes(title)').in('class_id', ids));
        const quizzes = await must(supabase.from('quizzes').select('id, title, due_at, classes(title)').in('class_id', ids));
        setItems([
          ...assignments.map((item) => ({ ...item, kind: 'Assignment' })),
          ...quizzes.map((item) => ({ ...item, kind: 'Quiz' })),
        ].sort((a, b) => new Date(a.due_at) - new Date(b.due_at)));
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
        ListHeaderComponent={<Title>Calendar</Title>}
        ListEmptyComponent={<Muted>{error || 'No deadlines yet.'}</Muted>}
        renderItem={({ item }) => (
          <Card>
            <Text style={{ color: colors.accent, fontWeight: '800' }}>{formatCampus(item.due_at)}</Text>
            <Text style={{ color: colors.ink, fontWeight: '700' }}>{item.title}</Text>
            <Muted>{item.kind} · {item.classes?.title}</Muted>
          </Card>
        )}
      />
    </Screen>
  );
}
