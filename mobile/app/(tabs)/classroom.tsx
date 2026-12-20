import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Plus } from 'lucide-react-native';

import { AppButton } from '@/components/AppButton';
import { AppEmptyState } from '@/components/AppEmptyState';
import { AppErrorState } from '@/components/AppErrorState';
import { AppHeader } from '@/components/AppHeader';
import { AppIconButton } from '@/components/AppIconButton';
import { AppInput } from '@/components/AppInput';
import { AppLoading } from '@/components/AppLoading';
import { AppText } from '@/components/AppText';
import { ClassCard } from '@/components/ClassCard';
import { Screen } from '@/components/Screen';
import { Timetable } from '@/components/Timetable';
import type { ClassroomSession } from '@/types/classroom';
import { fetchClasses, joinClass } from '@/services/api/classroom';
import { ApiError } from '@/services/api/client';
import { Radius, Spacing } from '@/theme';
import { useTheme } from '@/theme/ThemeProvider';
import type { ClassroomClass } from '@/types/classroom';

export default function ClassroomScreen() {
  const { colors } = useTheme();
  const [items, setItems] = useState<ClassroomClass[]>([]);
  const [schedule, setSchedule] = useState<ClassroomSession[]>([]);
  const [cohort, setCohort] = useState<string | null>(null);
  const [rollReady, setRollReady] = useState(true);
  const [canCreate, setCanCreate] = useState(false);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      const page = await fetchClasses();
      setItems(page.items);
      setSchedule(page.schedule ?? []);
      setCohort(page.cohort_label);
      setRollReady(page.roll_ready);
      setCanCreate(page.can_create);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load classes.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  async function onJoin() {
    setJoinError(null);
    setJoining(true);
    try {
      const joined = await joinClass(code);
      setCode('');
      await load();
      router.push(`/classroom/${joined.id}`);
    } catch (err) {
      setJoinError(err instanceof ApiError ? err.message : 'Could not join that class.');
    } finally {
      setJoining(false);
    }
  }

  return (
    <>
      <AppHeader
        title="Classroom"
        subtitle={cohort ?? (canCreate ? 'Classes you teach' : 'Classes for your roll number')}
        right={
          canCreate ? (
            <AppIconButton label="Create class" onPress={() => router.push('/classroom/create')}>
              <Plus color={colors.textPrimary} size={22} />
            </AppIconButton>
          ) : undefined
        }
      />
      <Screen scroll>
        <View style={[styles.join, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <AppText variant="heading3">Join with a code</AppText>
          <AppText variant="bodySmall" tone="secondary">
            Classes that match your roll number join automatically. Use a code for any other class.
          </AppText>
          <AppInput
            label="Class code"
            value={code}
            onChangeText={setCode}
            autoCapitalize="characters"
            autoCorrect={false}
          />
          {joinError ? <AppText tone="danger">{joinError}</AppText> : null}
          <AppButton label="Join class" onPress={onJoin} loading={joining} disabled={!code.trim()} />
        </View>
        {!rollReady && !canCreate ? (
          <AppText variant="bodySmall" tone="secondary" style={styles.hint}>
            Add a PUCIT roll number such as BSEF24M015 on verification so your classes can join you.
          </AppText>
        ) : null}
        {loading ? <AppLoading /> : null}
        {error ? <AppErrorState message={error} onRetry={load} /> : null}
        {!loading && !error && items.length === 0 ? (
          <AppEmptyState
            title="No classes yet"
            body={
              rollReady
                ? 'No class matches your roll number yet. Join with a code if your teacher shared one.'
                : 'Your classes appear here after your roll number is saved.'
            }
          />
        ) : null}
        {schedule.length > 0 ? (
          <View style={styles.list}>
            <Timetable items={schedule} />
          </View>
        ) : null}
        <View style={styles.list}>
          <AppText variant="heading3">Classes</AppText>
          {items.map((item) => (
            <ClassCard key={item.id} course={item} onPress={() => router.push(`/classroom/${item.id}`)} />
          ))}
        </View>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  join: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  hint: { marginTop: Spacing.sm },
  list: { marginTop: Spacing.md },
});
