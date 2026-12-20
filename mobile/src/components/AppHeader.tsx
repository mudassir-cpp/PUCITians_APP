import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Spacing } from '@/theme';
import { useTheme } from '@/theme/ThemeProvider';

import { AppIconButton } from './AppIconButton';
import { AppText } from './AppText';

type Props = {
  title: string;
  subtitle?: string;
  right?: ReactNode;
  onBack?: () => void;
};

export function AppHeader({ title, subtitle, right, onBack }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: insets.top + Spacing.xs, backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
      <View style={styles.row}>
        {onBack ? (
          <AppIconButton label="Go back" onPress={onBack}>
            <ChevronLeft color={colors.textPrimary} size={24} />
          </AppIconButton>
        ) : (
          <View style={styles.side} />
        )}
        <View style={styles.title}>
          <AppText variant="heading3" numberOfLines={1}>
            {title}
          </AppText>
          {subtitle ? (
            <AppText variant="caption" tone="muted" numberOfLines={1}>
              {subtitle}
            </AppText>
          ) : null}
        </View>
        <View style={styles.side}>{right}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: Spacing.xs,
    paddingBottom: Spacing.xs,
  },
  row: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  title: { flex: 1, alignItems: 'center' },
  side: { minWidth: 44, alignItems: 'flex-end', justifyContent: 'center' },
});
