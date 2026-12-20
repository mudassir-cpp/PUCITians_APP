import { Pressable, StyleSheet, View } from 'react-native';

import { Radius, Spacing } from '@/theme';
import { useTheme } from '@/theme/ThemeProvider';
import { classTone, studentCountLabel } from '@/utils/classroom';
import type { ClassroomClass } from '@/types/classroom';

import { AppText } from './AppText';
import { ClassBanner } from './ClassBanner';

export function ClassCard({ course, onPress }: { course: ClassroomClass; onPress: () => void }) {
  const { colors } = useTheme();
  const tone = classTone(course.id);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={course.title}
      onPress={onPress}
      style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
    >
      <ClassBanner id={course.id} title={course.title} code={course.invite_code} flat />
      <View style={styles.body}>
        <View style={styles.copy}>
          <AppText variant="bodySmall" tone="secondary">
            {course.teacher_name}
          </AppText>
          <AppText variant="caption" tone="muted">
            {course.cohort_label} · {studentCountLabel(course.student_count)}
          </AppText>
        </View>
        <AppText variant="bodySmall" weight="semibold" style={{ color: tone }}>
          Open
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    marginBottom: Spacing.sm,
  },
  body: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  copy: { flex: 1, gap: 2 },
});
