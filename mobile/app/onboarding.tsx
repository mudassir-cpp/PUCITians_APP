import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { AppButton } from '@/components/AppButton';
import { AppText } from '@/components/AppText';
import { Screen } from '@/components/Screen';
import { useUiStore } from '@/store/ui';
import { Radius, Spacing } from '@/theme';
import { useTheme } from '@/theme/ThemeProvider';

const pages = [
  {
    title: 'Your campus. Your community.',
    body: 'Connect with classmates, discover communities and stay updated with everything happening at PUCIT.',
  },
  {
    title: 'Find your people.',
    body: 'Join communities based on your department, interests and activities.',
  },
  {
    title: 'Be part of campus life.',
    body: 'Discover events, share ideas and connect with opportunities.',
  },
];

export default function OnboardingScreen() {
  const [index, setIndex] = useState(0);
  const finish = useUiStore((state) => state.finishOnboarding);
  const { colors } = useTheme();
  const page = pages[index];
  const last = index === pages.length - 1;

  async function complete() {
    await finish();
    router.replace('/(auth)/welcome');
  }

  return (
    <Screen>
      <Pressable accessibilityRole="button" accessibilityLabel="Skip onboarding" onPress={complete} style={styles.skip}>
        <AppText tone="secondary" weight="medium">
          Skip
        </AppText>
      </Pressable>
      <View style={styles.copy}>
        <AppText variant="caption" tone="primary" weight="semibold">
          {index + 1} of {pages.length}
        </AppText>
        <AppText variant="display">{page.title}</AppText>
        <AppText tone="secondary">{page.body}</AppText>
      </View>
      <View style={styles.dots}>
        {pages.map((item, dot) => (
          <View key={item.title} style={[styles.dot, { backgroundColor: dot === index ? colors.primary : colors.border, width: dot === index ? 18 : 8 }]} />
        ))}
      </View>
      <AppButton label={last ? 'Get Started' : 'Next'} onPress={last ? complete : () => setIndex(index + 1)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  skip: { alignSelf: 'flex-end', minHeight: 44, justifyContent: 'center' },
  copy: { flex: 1, justifyContent: 'center', gap: Spacing.md },
  dots: { flexDirection: 'row', gap: Spacing.xs, marginBottom: Spacing.lg },
  dot: { height: 8, borderRadius: Radius.full },
});
