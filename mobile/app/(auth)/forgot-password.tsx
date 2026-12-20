import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { AppButton } from '@/components/AppButton';
import { AppHeader } from '@/components/AppHeader';
import { AppInput } from '@/components/AppInput';
import { AppText } from '@/components/AppText';
import { Screen } from '@/components/Screen';
import { requestPasswordReset, resetPassword } from '@/services/api/auth';
import { ApiError } from '@/services/api/client';
import { Spacing } from '@/theme';

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [sent, setSent] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onRequest() {
    setLoading(true);
    setError(null);
    try {
      const result = await requestPasswordReset(email.trim());
      setSent(true);
      setMessage(result.dev_code ? `${result.message} Development code: ${result.dev_code}` : result.message);
      if (result.dev_code) setCode(result.dev_code);
    } catch (caught) {
      setError((caught as ApiError).message);
    } finally {
      setLoading(false);
    }
  }

  async function onReset() {
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await resetPassword(email.trim(), code.trim(), password);
      router.replace('/(auth)/login');
    } catch (caught) {
      setError((caught as ApiError).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.flex}>
      <AppHeader title="Forgot password" onBack={() => router.back()} />
      <Screen scroll>
        <View style={styles.form}>
          <AppInput label="Email address" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
          {!sent ? <AppButton label="Send reset code" loading={loading} onPress={onRequest} /> : null}
          {sent ? (
            <>
              <AppInput label="Reset code" keyboardType="number-pad" value={code} onChangeText={setCode} maxLength={6} />
              <AppInput label="New password" secureTextEntry value={password} onChangeText={setPassword} />
              <AppInput label="Confirm password" secureTextEntry value={confirm} onChangeText={setConfirm} />
              <AppButton label="Reset password" loading={loading} onPress={onReset} />
            </>
          ) : null}
          {message ? <AppText tone="secondary">{message}</AppText> : null}
          {error ? <AppText tone="danger">{error}</AppText> : null}
        </View>
      </Screen>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  form: { gap: Spacing.md },
});
