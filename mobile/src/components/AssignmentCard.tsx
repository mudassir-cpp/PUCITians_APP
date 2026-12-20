import { StyleSheet, View } from 'react-native';

import { Radius, Spacing } from '@/theme';
import { useTheme } from '@/theme/ThemeProvider';
import { formatDue } from '@/utils/classroom';
import type { ClassroomAssignment } from '@/types/classroom';

import { AppButton } from './AppButton';
import { AppInput } from './AppInput';
import { AppText } from './AppText';

export function AssignmentCard({
  item,
  canManage,
  draft,
  onDraft,
  onSubmit,
  submitting,
}: {
  item: ClassroomAssignment;
  canManage: boolean;
  draft: string;
  onDraft: (value: string) => void;
  onSubmit: () => void;
  submitting: boolean;
}) {
  const { colors } = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <AppText variant="caption" tone="secondary">
        {formatDue(item.due_at)}
        {canManage ? ` · ${item.submission_count} submitted` : item.my_submission ? ' · Submitted' : ' · Assigned'}
      </AppText>
      <AppText weight="semibold">{item.title}</AppText>
      <AppText tone="secondary">{item.details}</AppText>
      {!canManage ? (
        <View style={styles.form}>
          <AppInput
            label={item.my_submission ? 'Update submission' : 'Your work'}
            value={draft}
            onChangeText={onDraft}
            multiline
          />
          <AppButton label={item.my_submission ? 'Update' : 'Turn in'} onPress={onSubmit} loading={submitting} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    gap: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  form: { gap: Spacing.sm, marginTop: Spacing.sm },
});
