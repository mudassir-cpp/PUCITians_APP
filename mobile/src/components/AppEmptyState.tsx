import { StyleSheet, View } from 'react-native';

import { Spacing } from '@/theme';

import { AppButton } from './AppButton';
import { AppText } from './AppText';

type Props = {
  title: string;
  body: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function AppEmptyState({ title, body, actionLabel, onAction }: Props) {
  return (
    <View style={styles.wrap}>
      <AppText variant="heading3">{title}</AppText>
      <AppText tone="secondary">{body}</AppText>
      {actionLabel && onAction ? <AppButton label={actionLabel} onPress={onAction} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: Spacing.sm,
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.md,
  },
});
