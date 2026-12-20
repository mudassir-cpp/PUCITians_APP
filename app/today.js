import { useCallback, useState } from 'react';
import { FlatList, Text } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Pressable } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../DB/lib/supabase';
import { Card, Muted, Screen, Title, colors } from '../components/ui';
import { campusNow, cohortLabel } from '../lib/roll';
import { messageOf, must } from '../lib/query';

export default function TodayScreen() {
  const { profile } = useAuth();
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');
  const day = campusNow().getUTCDay();

  useFocusEffect(useCallback(() => {
    async function load() {
      try {
        let classes = [];
        if (profile.role === 'Admin') {
          classes = await must(supabase.from('classes').select('*').eq('is_archived', false));
        } else if (profile.role === 'Teacher') {
          classes = await must(supabase.from('classes').select('*').eq('teacher_id', profile.id).eq('is_archived', false));
        } else {
          const links = await must(supabase.from('enrollments').select('class_id').eq('student_id', profile.id));
          const ids = links.map((item) => item.class_id);
          classes = ids.length ? await must(supabase.from('classes').select('*').in('id', ids)) : [];
        }
        setRows(classes.filter((item) => item.meet_day === day).sort((a, b) => a.meet_time.localeCompare(b.meet_time)));
        setError('');
      } catch (err) {
        setError(messageOf(err));
      }
    }
    if (profile) load();
  }, [profile, day]));

  return (
    <Screen>
      <FlatList
        data={rows}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ padding: 16 }}
        ListHeaderComponent={<><Title>Today</Title><Muted>Campus day uses UTC+5.</Muted></>}
        ListEmptyComponent={<Muted>{error || 'No class is scheduled today.'}</Muted>}
        renderItem={({ item }) => (
          <Pressable onPress={() => router.push({ pathname: '/class/[id]', params: { id: String(item.id) } })}>
            <Card>
              <Text style={{ color: colors.accent, fontWeight: '800' }}>{item.meet_time}</Text>
              <Text style={{ color: colors.ink, fontWeight: '800' }}>{item.title}</Text>
              <Muted>{item.teacher_name} · {cohortLabel(item)}</Muted>
            </Card>
          </Pressable>
        )}
      />
    </Screen>
  );
}
