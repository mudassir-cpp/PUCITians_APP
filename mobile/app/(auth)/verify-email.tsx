import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { AppButton } from '@/components/AppButton';
import { AppHeader } from '@/components/AppHeader';
import { AppInput } from '@/components/AppInput';
import { AppText } from '@/components/AppText';
import { Screen } from '@/components/Screen';
import { resendVerification, verifyEmail } from '@/services/api/auth';
import { ApiError } from '@/services/api/client';
import { Spacing } from '@/theme';

export default function VerifyEmailScreen() {
  const params = useLocalSearchParams<{ email?: string; devCode?: string }>();
  const email = params.email ?? '';
  const [code, setCode] = useState(params.devCode ?? '');
  const [message, setMessage] = useState<string | null>(
    params.devCode ? 'Development mode shows the verification code here until email delivery is connected.' : null,
  );
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onVerify() {
    setLoading(true);
    setError(null);
    try {
      await verifyEmail(email, code.trim());
      router.replace('/(auth)/login');
    } catch (caught) {
      setError((caught as ApiError).message);
    } finally {
      setLoading(false);
    }
  }

  async function onResend() {
    setError(null);
    try {
      const result = await resendVerification(email);
      if (result.dev_code) setCode(result.dev_code);
      setMessage(result.message);
    } catch (caught) {
      setError((caught as ApiError).message);
    }
  }

  return (
    <View style={styles.flex}>
      <AppHeader title="Verify email" onBack={() => router.back()} />
      <Screen scroll>
        <View style={styles.form}>
          <AppText tone="secondary">Enter the 6-digit code for {email || 'your email'}.</AppText>
          <AppInput label="Verification code" keyboardType="number-pad" value={code} onChangeText={setCode} maxLength={6} />
          {message ? <AppText tone="secondary">{message}</AppText> : null}
          {error ? <AppText tone="danger">{error}</AppText> : null}
          <AppButton label="Verify email" loading={loading} onPress={onVerify} />
          <AppButton label="Resend code" variant="secondary" onPress={onResend} />
        </View>
      </Screen>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  form: { gap: Spacing.md },
});
