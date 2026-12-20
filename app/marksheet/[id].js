import { useCallback, useState } from 'react';
import { FlatList, Text } from 'react-native';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../DB/lib/supabase';
import { Card, Muted, Screen, Title, colors } from '../../components/ui';
import { messageOf, must } from '../../lib/query';

export default function MarksheetScreen() {
  const { id } = useLocalSearchParams();
  const { profile } = useAuth();
  const [course, setCourse] = useState(null);
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');

  useFocusEffect(useCallback(() => {
    async function load() {
      try {
        const item = await must(supabase.from('classes').select('*').eq('id', Number(id)).single());
        setCourse(item);
        const columns = await must(supabase.from('mark_columns').select('*').eq('class_id', Number(id)));
        const ids = columns.map((column) => column.id);
        const entries = ids.length
          ? await must(supabase.from('mark_entries').select('*').in('column_id', ids).eq('student_id', profile.id))
          : [];
        setRows(columns.map((column) => ({
          ...column,
          score: entries.find((entry) => entry.column_id === column.id)?.score,
        })));
        setError('');
      } catch (err) {
        setError(messageOf(err));
      }
    }
    if (profile) load();
  }, [id, profile]));

  const visible = rows.filter((row) => row.visible_to_students || profile?.role !== 'Student');
  const scored = visible.filter((row) => row.score != null);
  const total = scored.reduce((sum, row) => sum + Number(row.score), 0);

  return (
    <Screen>
      <FlatList
        data={visible}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ padding: 16 }}
        ListHeaderComponent={
          <>
            <Title>{course ? `${course.title} marksheet` : 'Marksheet'}</Title>
            <Muted>Only marks shared with you are listed. Visible total {total}.</Muted>
          </>
        }
        ListEmptyComponent={<Muted>{error || 'No marks available yet.'}</Muted>}
        renderItem={({ item }) => (
          <Card>
            <Text style={{ color: colors.muted }}>{item.name}</Text>
            <Text style={{ color: colors.ink, fontWeight: '800', fontSize: 18 }}>{item.score ?? 'Pending'}</Text>
          </Card>
        )}
      />
    </Screen>
  );
}
