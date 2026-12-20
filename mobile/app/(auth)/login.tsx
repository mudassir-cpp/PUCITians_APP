import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { AppButton } from '@/components/AppButton';
import { AppHeader } from '@/components/AppHeader';
import { AppInput } from '@/components/AppInput';
import { AppText } from '@/components/AppText';
import { Screen } from '@/components/Screen';
import { loginSchema, type LoginValues } from '@/features/auth/schemas';
import { fetchMe, loginAccount } from '@/services/api/auth';
import { ApiError } from '@/services/api/client';
import { useAuthStore } from '@/store/auth';
import { Spacing } from '@/theme';

export default function LoginScreen() {
  const setUser = useAuthStore((state) => state.setUser);
  const [formError, setFormError] = useState<string | null>(null);
  const { control, handleSubmit, formState } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  async function onSubmit(values: LoginValues) {
    setFormError(null);
    try {
      await loginAccount(values.email.trim(), values.password);
      const user = await fetchMe();
      setUser(user);
      router.replace('/(tabs)');
    } catch (error) {
      const apiError = error as ApiError;
      if (apiError.code === 'email_not_verified') {
        router.push({ pathname: '/(auth)/verify-email', params: { email: values.email.trim() } });
        return;
      }
      setFormError(apiError.message ?? 'Could not sign in.');
    }
  }

  return (
    <View style={styles.flex}>
      <AppHeader title="Log in" onBack={() => router.back()} />
      <Screen scroll>
        <View style={styles.form}>
          <Controller
            control={control}
            name="email"
            render={({ field, fieldState }) => (
              <AppInput
                label="Email address"
                autoCapitalize="none"
                keyboardType="email-address"
                value={field.value}
                onChangeText={field.onChange}
                error={fieldState.error?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="password"
            render={({ field, fieldState }) => (
              <AppInput
                label="Password"
                secureTextEntry
                value={field.value}
                onChangeText={field.onChange}
                error={fieldState.error?.message}
              />
            )}
          />
          {formError ? <AppText tone="danger">{formError}</AppText> : null}
          <AppButton label="Log in" loading={formState.isSubmitting} onPress={handleSubmit(onSubmit)} />
          <AppButton label="Forgot password" variant="ghost" onPress={() => router.push('/(auth)/forgot-password')} />
          <AppButton label="Create account" variant="secondary" onPress={() => router.push('/(auth)/register')} />
        </View>
      </Screen>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  form: { gap: Spacing.md },
});
