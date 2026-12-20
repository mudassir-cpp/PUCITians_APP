import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { AppButton } from '@/components/AppButton';
import { AppText } from '@/components/AppText';
import { Screen } from '@/components/Screen';
import { Radius, Spacing } from '@/theme';
import { useTheme } from '@/theme/ThemeProvider';

export default function WelcomeScreen() {
  const { colors } = useTheme();
  return (
    <Screen>
      <View style={styles.hero}>
        <View style={[styles.mark, { backgroundColor: colors.primary }]}>
          <AppText variant="heading2" tone="onPrimary">
            P
          </AppText>
        </View>
        <AppText variant="caption" tone="secondary" weight="medium">
          PUCIT CLASSROOM
        </AppText>
        <AppText variant="display">Your campus. Your community.</AppText>
        <AppText tone="secondary">Sign in with your university email to join classmates, communities, and campus life.</AppText>
      </View>
      <View style={styles.actions}>
        <AppButton label="Log in" onPress={() => router.push('/(auth)/login')} />
        <AppButton label="Create account" variant="secondary" onPress={() => router.push('/(auth)/register')} />
        <AppText variant="caption" tone="muted">
          By continuing you agree to the campus terms and privacy rules.
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { flex: 1, justifyContent: 'center', gap: Spacing.md },
  mark: { width: 56, height: 56, borderRadius: Radius.lg, alignItems: 'center', justifyContent: 'center' },
  actions: { gap: Spacing.sm, paddingBottom: Spacing.lg },
});
