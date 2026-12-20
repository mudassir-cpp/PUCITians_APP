import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';

import { Spacing } from '@/theme';
import { useTheme } from '@/theme/ThemeProvider';
import { resolveMediaUrl } from '@/utils/media';

import { AppText } from './AppText';

export function MediaCarousel({ urls, onOpen }: { urls: string[]; onOpen?: () => void }) {
  const { width } = useWindowDimensions();
  const { colors } = useTheme();
  const [index, setIndex] = useState(0);
  if (urls.length === 0) return null;

  return (
    <View>
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(event) => {
          const next = Math.round(event.nativeEvent.contentOffset.x / Math.max(width, 1));
          setIndex(next);
        }}
      >
        {urls.map((url) => (
          <Pressable key={url} accessibilityRole="button" accessibilityLabel="Open post image" onPress={onOpen}>
            <Image source={{ uri: resolveMediaUrl(url) ?? url }} style={[styles.media, { width, backgroundColor: colors.surfaceSecondary }]} contentFit="cover" />
          </Pressable>
        ))}
      </ScrollView>
      {urls.length > 1 ? (
        <View style={[styles.badge, { backgroundColor: colors.textPrimary }]}>
          <AppText variant="caption" tone="onPrimary">
            {index + 1}/{urls.length}
          </AppText>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  media: { height: 320, marginTop: Spacing.sm },
  badge: { position: 'absolute', right: Spacing.md, bottom: Spacing.sm, borderRadius: 12, paddingHorizontal: 8, paddingVertical: 2 },
});
