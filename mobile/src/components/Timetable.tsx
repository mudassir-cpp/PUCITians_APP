import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { Radius, Spacing } from '@/theme';
import { useTheme } from '@/theme/ThemeProvider';
import { classTone } from '@/utils/classroom';
import type { ClassroomSession } from '@/types/classroom';

import { AppText } from './AppText';

const DAYS = [
  { id: 0, short: 'Mon', long: 'Monday' },
  { id: 1, short: 'Tue', long: 'Tuesday' },
  { id: 2, short: 'Wed', long: 'Wednesday' },
  { id: 3, short: 'Thu', long: 'Thursday' },
  { id: 4, short: 'Fri', long: 'Friday' },
  { id: 5, short: 'Sat', long: 'Saturday' },
  { id: 6, short: 'Sun', long: 'Sunday' },
] as const;

function campusWeekday() {
  return (new Date().getDay() + 6) % 7;
}

function clock(value: string) {
  const [hourText, minute] = value.split(':');
  const hour = Number(hourText);
  const suffix = hour >= 12 ? 'pm' : 'am';
  const shown = hour % 12 || 12;
  return `${shown}:${minute} ${suffix}`;
}

export function Timetable({ items, title = 'This week' }: { items: ClassroomSession[]; title?: string }) {
  const { colors } = useTheme();
  const today = campusWeekday();
  const daysWithClass = useMemo(() => new Set(items.map((item) => item.weekday)), [items]);
  const initial = daysWithClass.has(today) ? today : (DAYS.find((day) => daysWithClass.has(day.id))?.id ?? 0);
  const [day, setDay] = useState(initial);
  const sessions = items
    .filter((item) => item.weekday === day)
    .slice()
    .sort((left, right) => left.starts_at.localeCompare(right.starts_at));

  if (items.length === 0) return null;

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={styles.heading}>
        <AppText variant="heading3">{title}</AppText>
        <AppText variant="caption" tone="secondary">
          {DAYS[day]?.long}
          {day === today ? ' · Today' : ''}
        </AppText>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.days}>
        {DAYS.filter((item) => daysWithClass.has(item.id)).map((item) => {
          const active = item.id === day;
          return (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              accessibilityLabel={item.long}
              onPress={() => setDay(item.id)}
              style={[
                styles.day,
                { backgroundColor: active ? colors.primary : colors.primarySoft },
              ]}
            >
              <AppText variant="caption" weight="semibold" tone={active ? 'onPrimary' : 'primary'}>
                {item.short}
              </AppText>
            </Pressable>
          );
        })}
      </ScrollView>
      <View style={styles.sessions}>
        {sessions.map((item) => {
          const tone = classTone(item.class_id);
          const online = item.starts_at === '00:00';
          return (
            <Pressable
              key={`${item.class_id}-${item.weekday}-${item.starts_at}`}
              accessibilityRole="button"
              accessibilityLabel={item.title}
              onPress={() => router.push(`/classroom/${item.class_id}`)}
              style={[styles.session, { backgroundColor: colors.background }]}
            >
              <View style={[styles.rail, { backgroundColor: tone }]} />
              <View style={styles.time}>
                <AppText variant="bodySmall" weight="semibold">
                  {online ? 'Online' : clock(item.starts_at)}
                </AppText>
                <AppText variant="caption" tone="muted">
                  {online ? 'Saturday' : clock(item.ends_at)}
                </AppText>
              </View>
              <View style={styles.copy}>
                <AppText weight="semibold" numberOfLines={2}>
                  {item.title}
                </AppText>
                <AppText variant="caption" tone="secondary" numberOfLines={1}>
                  {item.teacher_name}
                </AppText>
                {item.room ? (
                  <View style={[styles.room, { backgroundColor: colors.surface }]}>
                    <AppText variant="caption" tone="secondary" numberOfLines={1}>
                      {item.room}
                    </AppText>
                  </View>
                ) : null}
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: Radius.xl,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  heading: { gap: 2 },
  days: { gap: Spacing.xs, paddingVertical: 2 },
  day: {
    minWidth: 52,
    minHeight: 36,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.sm,
  },
  sessions: { gap: Spacing.sm },
  session: {
    flexDirection: 'row',
    alignItems: 'stretch',
    borderRadius: Radius.lg,
    overflow: 'hidden',
    minHeight: 84,
  },
  rail: { width: 6 },
  time: { width: 78, paddingVertical: Spacing.sm, paddingLeft: Spacing.sm, justifyContent: 'center', gap: 2 },
  copy: { flex: 1, paddingVertical: Spacing.sm, paddingRight: Spacing.sm, gap: 3, justifyContent: 'center' },
  room: {
    alignSelf: 'flex-start',
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.xs,
    paddingVertical: 2,
    maxWidth: '100%',
  },
});
