import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';

import { AppButton } from '@/components/AppButton';
import { AppEmptyState } from '@/components/AppEmptyState';
import { AppErrorState } from '@/components/AppErrorState';
import { AppHeader } from '@/components/AppHeader';
import { AppInput } from '@/components/AppInput';
import { AppLoading } from '@/components/AppLoading';
import { AppSegment } from '@/components/AppSegment';
import { AppText } from '@/components/AppText';
import { AssignmentCard } from '@/components/AssignmentCard';
import { ClassBanner } from '@/components/ClassBanner';
import { MarkSheet } from '@/components/MarkSheet';
import { MaterialCard } from '@/components/MaterialCard';
import { PersonRow } from '@/components/PersonRow';
import { Screen } from '@/components/Screen';
import { StreamPost } from '@/components/StreamPost';
import { Timetable } from '@/components/Timetable';
import { fetchClass, postAnnouncement, postAssignment, postMaterial, submitAssignment } from '@/services/api/classroom';
import { ApiError } from '@/services/api/client';
import { Spacing } from '@/theme';
import { studentCountLabel } from '@/utils/classroom';
import type { ClassroomDetail } from '@/types/classroom';

const tabs = [
  { id: 'stream', label: 'Stream' },
  { id: 'classwork', label: 'Work' },
  { id: 'marks', label: 'Marks' },
  { id: 'people', label: 'People' },
] as const;

export default function ClassScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [course, setCourse] = useState<ClassroomDetail | null>(null);
  const [tab, setTab] = useState<(typeof tabs)[number]['id']>('stream');
  const [error, setError] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const [assignmentTitle, setAssignmentTitle] = useState('');
  const [assignmentDetails, setAssignmentDetails] = useState('');
  const [materialTitle, setMaterialTitle] = useState('');
  const [materialDetails, setMaterialDetails] = useState('');
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!id) return;
    setError(null);
    try {
      const detail = await fetchClass(id);
      setCourse(detail);
      const next: Record<string, string> = {};
      detail.assignments.forEach((item) => {
        next[item.id] = item.my_submission ?? '';
      });
      setDrafts(next);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load this class.');
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  async function run(key: string, action: () => Promise<void>) {
    setFormError(null);
    setBusy(key);
    try {
      await action();
      await load();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Could not save that.');
    } finally {
      setBusy(null);
    }
  }

  if (error) {
    return (
      <>
        <AppHeader title="Class" onBack={() => router.back()} />
        <Screen>
          <AppErrorState message={error} onRetry={load} />
        </Screen>
      </>
    );
  }

  if (!course) {
    return (
      <>
        <AppHeader title="Class" onBack={() => router.back()} />
        <Screen>
          <AppLoading />
        </Screen>
      </>
    );
  }

  return (
    <>
      <AppHeader title={course.title} subtitle={course.cohort_label} onBack={() => router.back()} />
      <Screen scroll>
        <ClassBanner
          id={course.id}
          title={course.title}
          code={course.invite_code}
          meta={`${course.teacher_name} · ${studentCountLabel(course.student_count)}`}
        />
        {course.description ? (
          <AppText tone="secondary" style={styles.description}>
            {course.description}
          </AppText>
        ) : null}
        <View style={styles.tabs}>
          <AppSegment options={tabs} value={tab} onChange={setTab} />
        </View>
        {formError ? <AppText tone="danger">{formError}</AppText> : null}

        {tab === 'stream' ? (
          <View>
            {course.can_manage ? (
              <View style={styles.form}>
                <AppInput label="Announcement" value={announcement} onChangeText={setAnnouncement} multiline />
                <AppButton
                  label="Post to stream"
                  loading={busy === 'announcement'}
                  onPress={() =>
                    run('announcement', async () => {
                      await postAnnouncement(course.id, announcement);
                      setAnnouncement('');
                    })
                  }
                />
              </View>
            ) : null}
            {course.announcements.length === 0 ? (
              <AppEmptyState title="No posts yet" body="Class announcements will show up on this stream." />
            ) : null}
            {course.announcements.map((item) => (
              <StreamPost key={item.id} item={item} />
            ))}
            {(course.schedule ?? []).length > 0 ? <Timetable items={course.schedule} title="Class times" /> : null}
          </View>
        ) : null}

        {tab === 'marks' ? <MarkSheet marks={course.marks ?? { scope: 'own', columns: [], rows: [] }} /> : null}

        {tab === 'classwork' ? (
          <View>
            {course.can_manage ? (
              <View style={styles.form}>
                <AppInput label="Assignment title" value={assignmentTitle} onChangeText={setAssignmentTitle} />
                <AppInput label="Assignment details" value={assignmentDetails} onChangeText={setAssignmentDetails} multiline />
                <AppButton
                  label="Assign"
                  loading={busy === 'assignment'}
                  onPress={() =>
                    run('assignment', async () => {
                      await postAssignment(course.id, { title: assignmentTitle, details: assignmentDetails });
                      setAssignmentTitle('');
                      setAssignmentDetails('');
                    })
                  }
                />
                <AppInput label="Material title" value={materialTitle} onChangeText={setMaterialTitle} />
                <AppInput label="Material details" value={materialDetails} onChangeText={setMaterialDetails} multiline />
                <AppButton
                  label="Add material"
                  variant="secondary"
                  loading={busy === 'material'}
                  onPress={() =>
                    run('material', async () => {
                      await postMaterial(course.id, { title: materialTitle, details: materialDetails });
                      setMaterialTitle('');
                      setMaterialDetails('');
                    })
                  }
                />
              </View>
            ) : null}
            {course.assignments.length === 0 && course.materials.length === 0 ? (
              <AppEmptyState title="No classwork yet" body="Assignments and materials will appear here." />
            ) : null}
            {course.assignments.map((item) => (
              <AssignmentCard
                key={item.id}
                item={item}
                canManage={course.can_manage}
                draft={drafts[item.id] ?? ''}
                submitting={busy === item.id}
                onDraft={(value) => setDrafts((current) => ({ ...current, [item.id]: value }))}
                onSubmit={() =>
                  run(item.id, async () => {
                    await submitAssignment(item.id, drafts[item.id] ?? '');
                  })
                }
              />
            ))}
            {course.materials.map((item) => (
              <MaterialCard key={item.id} item={item} />
            ))}
          </View>
        ) : null}

        {tab === 'people' ? (
          <View>
            {course.people.map((person) => (
              <PersonRow key={person.id} person={person} />
            ))}
          </View>
        ) : null}
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  description: { marginTop: Spacing.sm },
  tabs: { marginVertical: Spacing.md },
  form: { gap: Spacing.sm, marginBottom: Spacing.md },
});
