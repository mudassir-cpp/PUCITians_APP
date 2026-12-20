import { useCallback, useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../DB/lib/supabase';
import { Button, Card, ClassCard, Field, Muted, Screen, Title, colors } from '../../components/ui';
import { cohortLabel } from '../../lib/roll';
import { messageOf, must } from '../../lib/query';

export default function ClassesScreen() {
  const { profile, setupError } = useAuth();
  const [classes, setClasses] = useState([]);
  const [notices, setNotices] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [page, setPage] = useState(0);
  const [code, setCode] = useState('');
  const [title, setTitle] = useState('');
  const [teacherEmail, setTeacherEmail] = useState('');
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeBody, setNoticeBody] = useState('');
  const [info, setInfo] = useState('');
  const pageSize = 12;

  const load = useCallback(async () => {
    if (!profile) return;
    try {
      let rows = [];
      if (profile.role === 'Admin') {
        rows = await must(supabase.from('classes').select('*').eq('is_archived', false).order('title'));
      } else if (profile.role === 'Teacher') {
        const taught = await must(
          supabase.from('classes').select('*').eq('is_archived', false).eq('teacher_id', profile.id).order('title')
        );
        const assists = await must(supabase.from('class_assistants').select('class_id').eq('user_id', profile.id));
        const ids = assists.map((item) => item.class_id);
        const helped = ids.length
          ? await must(supabase.from('classes').select('*').in('id', ids).eq('is_archived', false))
          : [];
        const seen = new Set();
        rows = [...taught, ...helped].filter((item) => (seen.has(item.id) ? false : seen.add(item.id)));
      } else {
        const links = await must(supabase.from('enrollments').select('class_id').eq('student_id', profile.id));
        const ids = links.map((item) => item.class_id);
        rows = ids.length
          ? await must(supabase.from('classes').select('*').in('id', ids).eq('is_archived', false).order('title'))
          : [];
      }
      setClasses(rows);
      setNotices(await must(supabase.from('campus_notices').select('*').order('created_at', { ascending: false }).limit(3)));
      setAlerts(await must(supabase.from('notifications').select('*').eq('user_id', profile.id).eq('is_read', false).order('created_at', { ascending: false }).limit(5)));
      setInfo('');
    } catch (err) {
      setInfo(messageOf(err));
    }
  }, [profile]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const pageCount = Math.max(1, Math.ceil(classes.length / pageSize));
  const visible = classes.slice(page * pageSize, page * pageSize + pageSize);

  async function join() {
    try {
      await must(supabase.rpc('join_class', { invite: code }));
      setCode('');
      await load();
    } catch (err) {
      setInfo(messageOf(err));
    }
  }

  async function createClass() {
    try {
      await must(supabase.from('classes').insert({
        title: title.trim(),
        invite_code: `${Date.now()}`.slice(-8),
        teacher_email: teacherEmail.trim().toLowerCase(),
        teacher_name: teacherEmail.trim(),
        program: '',
        batch: 0,
        section: 'M',
      }));
      await must(supabase.from('activity_logs').insert({ user_id: profile.id, action: 'Create class', detail: title.trim() }));
      setTitle('');
      setTeacherEmail('');
      await load();
    } catch (err) {
      setInfo(messageOf(err));
    }
  }

  async function postNotice() {
    try {
      await must(supabase.from('campus_notices').insert({
        author_id: profile.id,
        title: noticeTitle.trim(),
        body: noticeBody.trim(),
      }));
      const people = await must(supabase.from('profiles').select('id'));
      if (people.length) {
        await must(supabase.from('notifications').insert(
          people.map((person) => ({
            user_id: person.id,
            message: `Campus: ${noticeTitle.trim()}`,
            link: '/',
          }))
        ));
      }
      await must(supabase.from('activity_logs').insert({ user_id: profile.id, action: 'Announce', detail: noticeTitle.trim() }));
      setNoticeTitle('');
      setNoticeBody('');
      await load();
    } catch (err) {
      setInfo(messageOf(err));
    }
  }

  return (
    <Screen>
      <FlatList
        data={visible}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ padding: 16 }}
        ListHeaderComponent={
          <View>
            <Title>{profile?.full_name || 'Classes'}</Title>
            <Muted>{profile?.role} · {classes.length} classes</Muted>
            {setupError ? <Text style={{ color: colors.danger, marginTop: 8 }}>{setupError}</Text> : null}
            {info ? <Text style={{ color: colors.accent, marginTop: 8 }}>{info}</Text> : null}
            {alerts.map((item) => (
              <Card key={item.id}><Text style={{ color: colors.ink }}>{item.message}</Text></Card>
            ))}
            {notices.map((item) => (
              <Card key={item.id}>
                <Text style={{ fontWeight: '800', color: colors.ink }}>{item.title}</Text>
                <Muted>{item.body}</Muted>
              </Card>
            ))}
            {profile?.role === 'Student' ? (
              <View>
                <Field placeholder="Join with class code" value={code} onChangeText={setCode} autoCapitalize="characters" />
                <Button label="Join class" onPress={join} />
              </View>
            ) : null}
            {profile?.role === 'Admin' ? (
              <View>
                <Field placeholder="New class name" value={title} onChangeText={setTitle} />
                <Field placeholder="Teacher email" autoCapitalize="none" value={teacherEmail} onChangeText={setTeacherEmail} />
                <Button label="Create class" onPress={createClass} />
                <Field placeholder="Campus announcement title" value={noticeTitle} onChangeText={setNoticeTitle} />
                <Field placeholder="Announcement" value={noticeBody} onChangeText={setNoticeBody} />
                <Button label="Post campus announcement" tone="mint" onPress={postNotice} />
              </View>
            ) : null}
          </View>
        }
        ListEmptyComponent={<Muted>No classes yet.</Muted>}
        ListFooterComponent={
          pageCount > 1 ? (
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
              <Button label="Previous" onPress={() => setPage((value) => Math.max(0, value - 1))} disabled={page === 0} />
              <Muted>Page {page + 1} of {pageCount}</Muted>
              <Button label="Next" onPress={() => setPage((value) => Math.min(pageCount - 1, value + 1))} disabled={page + 1 >= pageCount} />
            </View>
          ) : null
        }
        renderItem={({ item }) => (
          <ClassCard
            id={item.id}
            code={item.invite_code}
            title={item.title}
            meta={`${item.teacher_name} · ${cohortLabel(item)}`}
            onPress={() => router.push({ pathname: '/class/[id]', params: { id: String(item.id) } })}
          />
        )}
      />
    </Screen>
  );
}
