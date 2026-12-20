import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { CircleHelp, Image as ImageIcon, ListTodo } from 'lucide-react-native';

import { Spacing } from '@/theme';
import { useTheme } from '@/theme/ThemeProvider';

import { AppAvatar } from './AppAvatar';
import { AppText } from './AppText';

type Props = {
  name: string;
  onCompose: () => void;
  onPhoto: () => void;
  onPoll: () => void;
  onQuestion: () => void;
};

export function FeedComposer({ name, onCompose, onPhoto, onPoll, onQuestion }: Props) {
  const { colors } = useTheme();

  return (
    <View style={[styles.wrap, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
      <View style={styles.row}>
        <AppAvatar name={name} size={40} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Create a post"
          onPress={onCompose}
          style={[styles.field, { backgroundColor: colors.surfaceSecondary }]}
        >
          <AppText tone="muted">What's happening on campus?</AppText>
        </Pressable>
      </View>
      <View style={[styles.actions, { borderTopColor: colors.border }]}>
        <ComposerAction label="Photo" onPress={onPhoto} icon={<ImageIcon color={colors.success} size={18} />} />
        <ComposerAction label="Poll" onPress={onPoll} icon={<ListTodo color={colors.primary} size={18} />} />
        <ComposerAction label="Question" onPress={onQuestion} icon={<CircleHelp color={colors.warning} size={18} />} />
      </View>
    </View>
  );
}

function ComposerAction({ label, onPress, icon }: { label: string; onPress: () => void; icon: ReactNode }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`Create ${label} post`} onPress={onPress} style={styles.action}>
      {icon}
      <AppText variant="bodySmall" weight="medium" tone="secondary">
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { borderBottomWidth: StyleSheet.hairlineWidth },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm },
  field: { flex: 1, minHeight: 44, borderRadius: 22, justifyContent: 'center', paddingHorizontal: Spacing.md },
  actions: { flexDirection: 'row', borderTopWidth: StyleSheet.hairlineWidth },
  action: { flex: 1, minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.xs },
});
