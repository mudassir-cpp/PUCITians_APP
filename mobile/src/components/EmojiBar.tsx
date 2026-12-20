import { Pressable, ScrollView, StyleSheet } from 'react-native';

import { Spacing } from '@/theme';

import { AppText } from './AppText';

const EMOJIS = ['👍', '❤️', '😂', '😮', '🎉', '🔥', '👏', '🙏'];

export function EmojiBar({ onPick }: { onPick: (emoji: string) => void }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row} keyboardShouldPersistTaps="handled">
      {EMOJIS.map((emoji) => (
        <Pressable key={emoji} accessibilityRole="button" accessibilityLabel={`Insert ${emoji}`} onPress={() => onPick(emoji)} style={styles.item}>
          <AppText>{emoji}</AppText>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: Spacing.xs, paddingVertical: Spacing.xs },
  item: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
});
