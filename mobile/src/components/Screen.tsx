import { ScrollView, StyleSheet, View, type ViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Spacing } from '@/theme';
import { useTheme } from '@/theme/ThemeProvider';

type Props = ViewProps & {
  scroll?: boolean;
  padded?: boolean;
};

export function Screen({ children, scroll, padded = true, style, ...props }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const contentStyle = [
    styles.content,
    padded ? styles.padded : null,
    { paddingBottom: insets.bottom + Spacing.lg },
    style,
  ];

  if (scroll) {
    return (
      <ScrollView
        style={[styles.flex, { backgroundColor: colors.background }]}
        contentContainerStyle={contentStyle}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
    );
  }

  return (
    <View {...props} style={[styles.flex, { backgroundColor: colors.background }, contentStyle]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { flexGrow: 1 },
  padded: { paddingHorizontal: Spacing.md, paddingTop: Spacing.md },
});
