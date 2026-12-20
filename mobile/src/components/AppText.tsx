import { Text, type TextProps, type TextStyle } from 'react-native';

import { Typography, type TextVariant } from '@/theme';
import { useTheme } from '@/theme/ThemeProvider';

type Props = TextProps & {
  variant?: TextVariant;
  tone?: 'primary' | 'secondary' | 'muted' | 'danger' | 'onPrimary';
  weight?: 'regular' | 'medium' | 'semibold';
};

export function AppText({ variant = 'body', tone = 'primary', weight, style, ...props }: Props) {
  const { colors } = useTheme();
  const color =
    tone === 'secondary'
      ? colors.textSecondary
      : tone === 'muted'
        ? colors.textMuted
        : tone === 'danger'
          ? colors.danger
          : tone === 'onPrimary'
            ? colors.onPrimary
            : colors.textPrimary;
  const resolved = weight ?? (Typography[variant].fontWeight === '600' ? 'semibold' : 'regular');
  const textStyle: TextStyle = {
    ...Typography[variant],
    color,
    fontFamily: resolved === 'semibold' ? 'Inter_600SemiBold' : resolved === 'medium' ? 'Inter_500Medium' : 'Inter_400Regular',
  };
  return <Text {...props} style={[textStyle, style]} />;
}
