import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { Radius, Spacing } from '@/theme';
import { useTheme } from '@/theme/ThemeProvider';

import { AppText } from './AppText';

type Props = TextInputProps & {
  label: string;
  error?: string;
};

export function AppInput({ label, error, multiline, ...props }: Props) {
  const { colors } = useTheme();
  return (
    <View style={styles.wrap}>
      <AppText variant="bodySmall" weight="medium" tone="secondary">
        {label}
      </AppText>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.textMuted}
        multiline={multiline}
        {...props}
        style={[
          styles.input,
          multiline ? styles.multiline : null,
          {
            color: colors.textPrimary,
            borderColor: error ? colors.danger : colors.border,
            backgroundColor: colors.surface,
          },
          props.style,
        ]}
      />
      {error ? (
        <AppText variant="caption" tone="danger">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: Spacing.xs },
  input: {
    minHeight: 48,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.md,
    fontSize: 16,
    fontFamily: 'Inter_400Regular',
  },
  multiline: { minHeight: 112, paddingTop: Spacing.sm, textAlignVertical: 'top' },
});
