import { useCallback, useState } from 'react';
import { FlatList, Text } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { supabase } from '../../DB/lib/supabase';
import { Button, Card, Chip, Muted, Screen, Title, colors } from '../../components/ui';
import { messageOf, must } from '../../lib/query';

export default function PeopleScreen() {
  const [people, setPeople] = useState([]);
  const [page, setPage] = useState(0);
  const [error, setError] = useState('');
  const pageSize = 20;

  const load = useCallback(async () => {
    try {
      setPeople(await must(supabase.from('profiles').select('*').order('full_name')));
      setError('');
    } catch (err) {
      setError(messageOf(err));
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function changeRole(id, role) {
    await must(supabase.from('profiles').update({ role }).eq('id', id));
    await load();
  }

  const pageCount = Math.max(1, Math.ceil(people.length / pageSize));
  const visible = people.slice(page * pageSize, page * pageSize + pageSize);

  return (
    <Screen>
      <FlatList
        data={visible}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16 }}
        ListHeaderComponent={<><Title>People</Title><Muted>{people.length} accounts · page {page + 1} of {pageCount}</Muted></>}
        ListEmptyComponent={<Muted>{error || 'No accounts yet.'}</Muted>}
        ListFooterComponent={pageCount > 1 ? <Button label="Next page" onPress={() => setPage((value) => (value + 1) % pageCount)} /> : null}
        renderItem={({ item }) => (
          <Card>
            <Text style={{ fontWeight: '800', color: colors.ink }}>{item.full_name}</Text>
            <Muted>{item.email} · {item.role} · {item.roll_number || 'No roll'}</Muted>
            <Chip label="Student" active={item.role === 'Student'} onPress={() => changeRole(item.id, 'Student')} />
            <Chip label="Teacher" active={item.role === 'Teacher'} onPress={() => changeRole(item.id, 'Teacher')} />
            <Chip label="Admin" active={item.role === 'Admin'} onPress={() => changeRole(item.id, 'Admin')} />
          </Card>
        )}
      />
    </Screen>
  );
}
