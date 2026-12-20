import { useCallback, useState } from 'react';
import { Alert, Linking, ScrollView, Text, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { decode } from 'base64-arraybuffer';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../DB/lib/supabase';
import { Button, Card, Chip, Field, Muted, Screen, colors, toneFor } from '../../components/ui';
import { cohortLabel, formatCampus } from '../../lib/roll';
import { messageOf, must } from '../../lib/query';

export default function ClassScreen() {
  const { id } = useLocalSearchParams();
  const classId = Number(id);
  const { profile } = useAuth();
  const [tab, setTab] = useState('Stream');
  const [course, setCourse] = useState(null);
  const [manage, setManage] = useState(false);
  const [announcements, setAnnouncements] = useState([]);
  const [comments, setComments] = useState([]);
  const [reads, setReads] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [columns, setColumns] = useState([]);
  const [entries, setEntries] = useState([]);
  const [people, setPeople] = useState([]);
  const [chat, setChat] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [comment, setComment] = useState('');
  const [chatBody, setChatBody] = useState('');
  const [materialTitle, setMaterialTitle] = useState('');
  const [materialUrl, setMaterialUrl] = useState('');
  const [assignmentTitle, setAssignmentTitle] = useState('');
  const [assignmentDetails, setAssignmentDetails] = useState('');
  const [columnName, setColumnName] = useState('');
  const [quizTitle, setQuizTitle] = useState('');
  const [prompt, setPrompt] = useState('');
  const [options, setOptions] = useState({ a: '', b: '', c: '', d: '' });
  const [assistantEmail, setAssistantEmail] = useState('');
  const [answers, setAnswers] = useState({});
  const [info, setInfo] = useState('');
  const [status, requestPermission] = ImagePicker.useMediaLibraryPermissions();

  const load = useCallback(async () => {
    try {
      const row = await must(supabase.from('classes').select('*').eq('id', classId).single());
      setCourse(row);
      const canManage = profile?.role === 'Admin' || row.teacher_id === profile?.id || row.teacher_email === profile?.email;
      const assists = await must(supabase.from('class_assistants').select('user_id').eq('class_id', classId));
      const allowed = canManage || assists.some((item) => item.user_id === profile?.id);
      setManage(allowed);

      const posts = await must(supabase.from('announcements').select('*').eq('class_id', classId).order('pinned', { ascending: false }).order('created_at', { ascending: false }));
      setAnnouncements(posts);
      const postIds = posts.map((item) => item.id);
      setComments(postIds.length ? await must(supabase.from('announcement_comments').select('*').in('announcement_id', postIds)) : []);
      setReads(postIds.length ? await must(supabase.from('announcement_reads').select('*').in('announcement_id', postIds)) : []);
      if (profile && postIds.length) {
        for (const post of posts) {
          await supabase.from('announcement_reads').upsert({ announcement_id: post.id, user_id: profile.id }, { onConflict: 'announcement_id,user_id' });
        }
      }
      setMaterials(await must(supabase.from('materials').select('*').eq('class_id', classId).order('created_at', { ascending: false })));
      setAssignments(await must(supabase.from('assignments').select('*').eq('class_id', classId).order('due_at')));
      setSubmissions(await must(supabase.from('assignment_submissions').select('*, assignments!inner(class_id)').eq('assignments.class_id', classId)));
      const quizRows = await must(supabase.from('quizzes').select(allowed ? '*' : 'id, class_id, title, due_at, prompt, option_a, option_b, option_c, option_d, scores_visible').eq('class_id', classId));
      setQuizzes(quizRows);
      setAttempts(await must(supabase.from('quiz_attempts').select('*, quizzes!inner(class_id)').eq('quizzes.class_id', classId)));
      setColumns(await must(supabase.from('mark_columns').select('*').eq('class_id', classId)));
      const columnIds = (await must(supabase.from('mark_columns').select('id').eq('class_id', classId))).map((item) => item.id);
      setEntries(columnIds.length ? await must(supabase.from('mark_entries').select('*').in('column_id', columnIds)) : []);
      const enrolled = await must(supabase.from('enrollments').select('student_id').eq('class_id', classId));
      const studentIds = enrolled.map((item) => item.student_id);
      setPeople(studentIds.length ? await must(supabase.from('profiles').select('*').in('id', studentIds)) : []);
      setChat(await must(supabase.from('chat_messages').select('*').eq('class_id', classId).order('created_at')));
      setAttendance(await must(supabase.from('attendance_marks').select('*').eq('class_id', classId)));
      setInfo('');
    } catch (err) {
      setInfo(messageOf(err));
    }
  }, [classId, profile]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function run(action) {
    try {
      await action();
      await load();
    } catch (err) {
      setInfo(messageOf(err));
    }
  }

  async function pickAndUpload(folder) {
    if (!status?.granted) {
      const res = await requestPermission();
      if (!res.granted) {
        if (!res.canAskAgain) {
          Alert.alert('Permission Required', 'Open settings to allow photos', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Open Settings', onPress: () => Linking.openSettings() },
          ]);
        }
        return null;
      }
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 1,
      base64: true,
    });
    if (result.canceled) return null;
    const asset = result.assets[0];
    const filePath = `${profile.id}/${folder}-${Date.now()}.jpg`;
    const { error } = await supabase.storage.from('materials').upload(filePath, decode(asset.base64), { contentType: 'image/jpeg' });
    if (error) throw error;
    return { filePath, fileName: asset.fileName || 'photo.jpg' };
  }

  if (!course) {
    return (
      <Screen>
        <Muted>{info || 'Loading class…'}</Muted>
      </Screen>
    );
  }

  const tabs = manage ? ['Stream', 'Classwork', 'People', 'Grades', 'Chat', 'Attend'] : ['Stream', 'Classwork', 'Grades', 'Chat'];

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <View style={{ backgroundColor: toneFor(course.id), borderRadius: 22, padding: 18, marginBottom: 14 }}>
          <Text style={{ color: 'rgba(255,255,255,0.86)', fontWeight: '700' }}>{course.invite_code}</Text>
          <Text style={{ color: '#fff', fontSize: 26, fontWeight: '700', marginTop: 6 }}>{course.title}</Text>
          <Text style={{ color: 'rgba(255,255,255,0.9)', marginTop: 6 }}>{course.teacher_name} · {cohortLabel(course)}</Text>
        </View>
        {info ? <Text style={{ color: colors.danger, marginVertical: 8 }}>{info}</Text> : null}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginVertical: 10 }}>
          {tabs.map((name) => <Chip key={name} label={name} active={tab === name} onPress={() => setTab(name)} />)}
        </View>

        {tab === 'Stream' ? (
          <View>
            {manage ? (
              <View>
                <Field placeholder="Announcement title" value={title} onChangeText={setTitle} />
                <Field placeholder="Announcement" value={body} onChangeText={setBody} />
                <Button label="Post" onPress={() => run(async () => {
                  await must(supabase.from('announcements').insert({ class_id: classId, author_id: profile.id, title: title.trim(), body: body.trim() }));
                  setTitle('');
                  setBody('');
                })} />
              </View>
            ) : null}
            {announcements.map((item) => (
              <Card key={item.id}>
                <Text style={{ fontWeight: '800', color: colors.ink }}>{item.pinned ? 'Pinned · ' : ''}{item.title}</Text>
                <Muted>{item.body}</Muted>
                <Muted>Seen {reads.filter((read) => read.announcement_id === item.id).length}</Muted>
                {manage ? <Button label={item.pinned ? 'Unpin' : 'Pin'} onPress={() => run(() => must(supabase.from('announcements').update({ pinned: !item.pinned }).eq('id', item.id)))} /> : null}
                {comments.filter((row) => row.announcement_id === item.id).map((row) => (
                  <Muted key={row.id}>{row.body}</Muted>
                ))}
                <Field placeholder="Comment" value={comment} onChangeText={setComment} />
                <Button label="Comment" onPress={() => run(async () => {
                  await must(supabase.from('announcement_comments').insert({ announcement_id: item.id, author_id: profile.id, body: comment.trim() }));
                  setComment('');
                })} />
              </Card>
            ))}
          </View>
        ) : null}

        {tab === 'Classwork' ? (
          <View>
            {manage ? (
              <View>
                <Field placeholder="Material title" value={materialTitle} onChangeText={setMaterialTitle} />
                <Field placeholder="Material link" value={materialUrl} onChangeText={setMaterialUrl} />
                <Button label="Add material link" onPress={() => run(async () => {
                  await must(supabase.from('materials').insert({ class_id: classId, title: materialTitle.trim(), kind: 'Link', url: materialUrl.trim() }));
                  setMaterialTitle('');
                  setMaterialUrl('');
                })} />
                <Button label="Upload photo" tone="mint" onPress={() => run(async () => {
                  const uploaded = await pickAndUpload('material');
                  if (!uploaded) return;
                  await must(supabase.from('materials').insert({
                    class_id: classId,
                    title: materialTitle.trim() || uploaded.fileName,
                    kind: 'Photo',
                    storage_path: uploaded.filePath,
                  }));
                })} />
                <Field placeholder="Assignment title" value={assignmentTitle} onChangeText={setAssignmentTitle} />
                <Field placeholder="Details" value={assignmentDetails} onChangeText={setAssignmentDetails} />
                <Button label="Add assignment due in 3 days" onPress={() => run(async () => {
                  const due = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString();
                  await must(supabase.from('assignments').insert({ class_id: classId, title: assignmentTitle.trim(), details: assignmentDetails.trim(), due_at: due }));
                  setAssignmentTitle('');
                  setAssignmentDetails('');
                })} />
                <Field placeholder="Quiz title" value={quizTitle} onChangeText={setQuizTitle} />
                <Field placeholder="Question" value={prompt} onChangeText={setPrompt} />
                <Field placeholder="Option A" value={options.a} onChangeText={(value) => setOptions((current) => ({ ...current, a: value }))} />
                <Field placeholder="Option B" value={options.b} onChangeText={(value) => setOptions((current) => ({ ...current, b: value }))} />
                <Field placeholder="Option C" value={options.c} onChangeText={(value) => setOptions((current) => ({ ...current, c: value }))} />
                <Field placeholder="Option D" value={options.d} onChangeText={(value) => setOptions((current) => ({ ...current, d: value }))} />
                <Button label="Add quiz, correct answer A" onPress={() => run(async () => {
                  await must(supabase.from('quizzes').insert({
                    class_id: classId,
                    title: quizTitle.trim(),
                    due_at: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
                    prompt: prompt.trim(),
                    option_a: options.a.trim(),
                    option_b: options.b.trim(),
                    option_c: options.c.trim(),
                    option_d: options.d.trim(),
                    correct_index: 0,
                  }));
                })} />
              </View>
            ) : null}

            {materials.map((item) => (
              <Card key={item.id}>
                <Text style={{ fontWeight: '700', color: colors.ink }}>{item.title}</Text>
                <Muted>{item.kind}</Muted>
                {item.url ? <Button label="Open link" onPress={() => Linking.openURL(item.url)} /> : null}
              </Card>
            ))}

            {assignments.map((item) => {
              const mine = submissions.find((row) => row.assignment_id === item.id && row.student_id === profile.id);
              const closed = !item.allow_late && new Date(item.due_at) < new Date();
              return (
                <Card key={item.id}>
                  <Text style={{ fontWeight: '800', color: colors.ink }}>{item.title}</Text>
                  <Muted>{item.details}</Muted>
                  <Muted>Due {formatCampus(item.due_at)}{item.allow_late ? ' · late allowed' : ''}{closed ? ' · closed' : ''}</Muted>
                  {manage ? (
                    <View>
                      <Muted>{submissions.filter((row) => row.assignment_id === item.id).length} submissions</Muted>
                      <Button label={item.allow_late ? 'Lock late work' : 'Allow late work'} onPress={() => run(() => must(supabase.from('assignments').update({ allow_late: !item.allow_late }).eq('id', item.id)))} />
                    </View>
                  ) : (
                    <Button
                      label={mine ? 'Submitted' : closed ? 'Closed' : 'Submit photo'}
                      disabled={Boolean(mine) || closed}
                      onPress={() => run(async () => {
                        const uploaded = await pickAndUpload(`submit-${item.id}`);
                        if (!uploaded) return;
                        await must(supabase.from('assignment_submissions').insert({
                          assignment_id: item.id,
                          student_id: profile.id,
                          file_name: uploaded.fileName,
                          storage_path: uploaded.filePath,
                          is_late: new Date(item.due_at) < new Date(),
                        }));
                      })}
                    />
                  )}
                </Card>
              );
            })}

            {quizzes.map((item) => {
              const attempt = attempts.find((row) => row.quiz_id === item.id && row.student_id === profile.id);
              return (
                <Card key={item.id}>
                  <Text style={{ fontWeight: '800', color: colors.ink }}>{item.title}</Text>
                  <Muted>{item.prompt}</Muted>
                  {manage ? (
                    <Button label={item.scores_visible ? 'Hide scores' : 'Share scores'} onPress={() => run(() => must(supabase.from('quizzes').update({ scores_visible: !item.scores_visible }).eq('id', item.id)))} />
                  ) : attempt ? (
                    <Muted>{item.scores_visible ? `Score ${attempt.score} / ${attempt.total}` : 'Submitted'}</Muted>
                  ) : (
                    <View>
                      {['a', 'b', 'c', 'd'].map((key, index) => (
                        <Chip key={key} label={item[`option_${key}`]} active={answers[item.id] === index} onPress={() => setAnswers((current) => ({ ...current, [item.id]: index }))} />
                      ))}
                      <Button label="Submit quiz" onPress={() => run(async () => {
                        const full = await must(supabase.from('quizzes').select('correct_index').eq('id', item.id).single());
                        const score = answers[item.id] === full.correct_index ? 1 : 0;
                        await must(supabase.from('quiz_attempts').insert({ quiz_id: item.id, student_id: profile.id, score, total: 1 }));
                      })} />
                    </View>
                  )}
                </Card>
              );
            })}
          </View>
        ) : null}

        {tab === 'Grades' ? (
          <View>
            <Button label="Open marksheet" onPress={() => router.push({ pathname: '/marksheet/[id]', params: { id: String(classId) } })} />
            {manage ? (
              <View>
                <Field placeholder="Mark column" value={columnName} onChangeText={setColumnName} />
                <Button label="Add column" onPress={() => run(async () => {
                  await must(supabase.from('mark_columns').insert({ class_id: classId, name: columnName.trim(), visible_to_students: false }));
                  setColumnName('');
                })} />
              </View>
            ) : null}
            {columns.map((column) => (
              <Card key={column.id}>
                <Text style={{ fontWeight: '800', color: colors.ink }}>{column.name}</Text>
                <Muted>{column.visible_to_students ? 'Visible to students' : 'Hidden'}</Muted>
                {manage ? (
                  <View>
                    <Button label={column.visible_to_students ? 'Hide from students' : 'Share with students'} onPress={() => run(() => must(supabase.from('mark_columns').update({ visible_to_students: !column.visible_to_students }).eq('id', column.id)))} />
                    {people.map((person) => {
                      const entry = entries.find((row) => row.column_id === column.id && row.student_id === person.id);
                      return (
                        <View key={person.id}>
                          <Muted>{person.full_name}: {entry ? entry.score : '—'}</Muted>
                          <Button label="Save 8" onPress={() => run(() => must(supabase.from('mark_entries').upsert({ column_id: column.id, student_id: person.id, score: 8 }, { onConflict: 'column_id,student_id' })))} />
                        </View>
                      );
                    })}
                  </View>
                ) : (
                  <Muted>{entries.find((row) => row.column_id === column.id && row.student_id === profile.id)?.score ?? 'No mark yet'}</Muted>
                )}
              </Card>
            ))}
            {manage ? (
              <Button label="Export marks CSV" onPress={() => {
                const header = ['Student', ...columns.map((column) => column.name)].join(',');
                const lines = people.map((person) => [person.full_name, ...columns.map((column) => entries.find((row) => row.column_id === column.id && row.student_id === person.id)?.score ?? '')].join(','));
                Alert.alert('Marks CSV', [header, ...lines].join('\n'));
              }} />
            ) : null}
          </View>
        ) : null}

        {tab === 'People' ? (
          <View>
            <Field placeholder="TA email" autoCapitalize="none" value={assistantEmail} onChangeText={setAssistantEmail} />
            <Button label="Add TA" onPress={() => run(async () => {
              const person = await must(supabase.from('profiles').select('id').eq('email', assistantEmail.trim().toLowerCase()).single());
              await must(supabase.from('class_assistants').insert({ class_id: classId, user_id: person.id }));
              setAssistantEmail('');
            })} />
            {people.map((person) => (
              <Card key={person.id}>
                <Text style={{ fontWeight: '700', color: colors.ink }}>{person.full_name}</Text>
                <Muted>{person.roll_number || person.email}</Muted>
              </Card>
            ))}
          </View>
        ) : null}

        {tab === 'Chat' ? (
          <View>
            {chat.map((item) => (
              <Card key={item.id}>
                <Muted>{item.body}</Muted>
              </Card>
            ))}
            <Field placeholder="Class chat" value={chatBody} onChangeText={setChatBody} />
            <Button label="Send" onPress={() => run(async () => {
              await must(supabase.from('chat_messages').insert({ class_id: classId, author_id: profile.id, body: chatBody.trim() }));
              setChatBody('');
            })} />
          </View>
        ) : null}

        {tab === 'Attend' ? (
          <View>
            {people.map((person) => {
              const today = new Date().toISOString().slice(0, 10);
              const mark = attendance.find((row) => row.student_id === person.id && row.day === today);
              return (
                <Card key={person.id}>
                  <Text style={{ fontWeight: '700', color: colors.ink }}>{person.full_name}</Text>
                  <Muted>{mark ? (mark.present ? 'Present' : 'Absent') : 'Not marked'}</Muted>
                  <Button label="Present" tone="mint" onPress={() => run(() => must(supabase.from('attendance_marks').upsert({ class_id: classId, student_id: person.id, day: today, present: true }, { onConflict: 'class_id,student_id,day' })))} />
                  <Button label="Absent" tone="danger" onPress={() => run(() => must(supabase.from('attendance_marks').upsert({ class_id: classId, student_id: person.id, day: today, present: false }, { onConflict: 'class_id,student_id,day' })))} />
                </Card>
              );
            })}
          </View>
        ) : null}

        {profile?.role === 'Admin' ? (
          <Button label="Archive class" tone="danger" onPress={() => {
            Alert.alert('Archive class?', 'Students will no longer see this class.', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Archive', style: 'destructive', onPress: () => run(async () => {
                await must(supabase.from('classes').update({ is_archived: true }).eq('id', classId));
                router.back();
              }) },
            ]);
          }} />
        ) : null}
      </ScrollView>
    </Screen>
  );
}
