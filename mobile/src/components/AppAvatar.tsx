import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';

import { Radius } from '@/theme';
import { useTheme } from '@/theme/ThemeProvider';
import { resolveMediaUrl } from '@/utils/media';

import { AppText } from './AppText';

export function AppAvatar({ name, size = 40, uri }: { name: string; size?: number; uri?: string | null }) {
  const { colors } = useTheme();
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  const resolved = resolveMediaUrl(uri);
  if (resolved) {
    return (
      <Image
        source={{ uri: resolved }}
        accessibilityLabel={`${name} avatar`}
        style={{ width: size, height: size, borderRadius: Radius.full, backgroundColor: colors.primarySoft }}
        contentFit="cover"
      />
    );
  }

  return (
    <View
      accessibilityLabel={`${name} avatar`}
      style={[styles.avatar, { width: size, height: size, borderRadius: Radius.full, backgroundColor: colors.primarySoft }]}
    >
      <AppText variant={size >= 56 ? 'body' : 'caption'} weight="semibold" tone="primary">
        {initials || 'P'}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: { alignItems: 'center', justifyContent: 'center' },
});
