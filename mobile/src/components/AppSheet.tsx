import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Radius, Spacing } from '@/theme';
import { useTheme } from '@/theme/ThemeProvider';

import { AppText } from './AppText';

export type SheetAction = {
  label: string;
  onPress: () => void;
  destructive?: boolean;
};

export function AppSheet({
  visible,
  title,
  actions,
  onClose,
}: {
  visible: boolean;
  title: string;
  actions: SheetAction[];
  onClose: () => void;
}) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable accessibilityLabel="Close actions" onPress={onClose} style={styles.backdrop}>
        <Pressable onPress={() => undefined} style={[styles.sheet, { backgroundColor: colors.surface, paddingBottom: insets.bottom + Spacing.md }]}>
          <View style={[styles.handle, { backgroundColor: colors.border }]} />
          <AppText variant="heading3" style={styles.title}>
            {title}
          </AppText>
          {actions.map((action) => (
            <Pressable
              key={action.label}
              accessibilityRole="button"
              onPress={() => {
                onClose();
                action.onPress();
              }}
              style={[styles.action, { borderTopColor: colors.border }]}
            >
              <AppText tone={action.destructive ? 'danger' : 'primary'} weight="medium">
                {action.label}
              </AppText>
            </Pressable>
          ))}
          <Pressable accessibilityRole="button" onPress={onClose} style={[styles.action, { borderTopColor: colors.border }]}>
            <AppText tone="secondary" weight="medium">
              Cancel
            </AppText>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(15, 23, 42, 0.42)' },
  sheet: { borderTopLeftRadius: Radius.xl, borderTopRightRadius: Radius.xl, paddingTop: Spacing.sm },
  handle: { alignSelf: 'center', width: 36, height: 4, borderRadius: 2, marginBottom: Spacing.sm },
  title: { paddingHorizontal: Spacing.md, paddingBottom: Spacing.sm },
  action: { minHeight: 52, justifyContent: 'center', paddingHorizontal: Spacing.md, borderTopWidth: StyleSheet.hairlineWidth },
});
