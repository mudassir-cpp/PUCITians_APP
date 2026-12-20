import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { Camera, ImagePlus, X } from 'lucide-react-native';

import type { LocalImage } from '@/services/uploads';
import { Radius, Spacing } from '@/theme';
import { useTheme } from '@/theme/ThemeProvider';

import { AppText } from './AppText';

export function PhotoTray({
  images,
  onLibrary,
  onCamera,
  onRemove,
}: {
  images: LocalImage[];
  onLibrary: () => void;
  onCamera: () => void;
  onRemove: (uri: string) => void;
}) {
  const { colors } = useTheme();
  const full = images.length >= 4;

  return (
    <View style={styles.wrap}>
      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Choose photos"
          disabled={full}
          onPress={onLibrary}
          style={[styles.action, { backgroundColor: colors.surfaceSecondary, opacity: full ? 0.5 : 1 }]}
        >
          <ImagePlus color={colors.primary} size={18} />
          <AppText variant="bodySmall" weight="medium">
            Photos
          </AppText>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Take a photo"
          disabled={full}
          onPress={onCamera}
          style={[styles.action, { backgroundColor: colors.surfaceSecondary, opacity: full ? 0.5 : 1 }]}
        >
          <Camera color={colors.success} size={18} />
          <AppText variant="bodySmall" weight="medium">
            Camera
          </AppText>
        </Pressable>
      </View>
      {images.length > 0 ? (
        <View style={styles.grid}>
          {images.map((image) => (
            <View key={image.uri} style={styles.thumbWrap}>
              <Image source={{ uri: image.uri }} style={styles.thumb} contentFit="cover" accessibilityLabel="Attached photo" />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Remove photo"
                onPress={() => onRemove(image.uri)}
                style={[styles.remove, { backgroundColor: colors.textPrimary }]}
              >
                <X color={colors.surface} size={14} />
              </Pressable>
            </View>
          ))}
        </View>
      ) : (
        <AppText variant="caption" tone="muted">
          Attach up to 4 photos. A photo post can go out without a caption.
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: Spacing.sm },
  actions: { flexDirection: 'row', gap: Spacing.sm },
  action: { flex: 1, minHeight: 48, borderRadius: Radius.lg, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.xs },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  thumbWrap: { width: 88, height: 88 },
  thumb: { width: 88, height: 88, borderRadius: Radius.md },
  remove: { position: 'absolute', top: 6, right: 6, width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
});
