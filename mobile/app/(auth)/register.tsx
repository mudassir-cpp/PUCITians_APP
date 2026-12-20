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
import { registerSchema, type RegisterValues } from '@/features/auth/schemas';
import { registerAccount } from '@/services/api/auth';
import { ApiError } from '@/services/api/client';
import { Spacing } from '@/theme';

export default function RegisterScreen() {
  const [formError, setFormError] = useState<string | null>(null);
  const { control, handleSubmit, formState } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { fullName: '', email: '', password: '', confirmPassword: '' },
  });

  async function onSubmit(values: RegisterValues) {
    setFormError(null);
    try {
      const result = await registerAccount(values.fullName.trim(), values.email.trim(), values.password);
      router.push({
        pathname: '/(auth)/verify-email',
        params: {
          email: values.email.trim(),
          devCode: result.dev_verification_code ?? '',
        },
      });
    } catch (error) {
      setFormError((error as ApiError).message ?? 'Could not create the account.');
    }
  }

  return (
    <View style={styles.flex}>
      <AppHeader title="Create account" onBack={() => router.back()} />
      <Screen scroll>
        <View style={styles.form}>
          <Controller
            control={control}
            name="fullName"
            render={({ field, fieldState }) => (
              <AppInput label="Full name" value={field.value} onChangeText={field.onChange} error={fieldState.error?.message} />
            )}
          />
          <Controller
            control={control}
            name="email"
            render={({ field, fieldState }) => (
              <AppInput
                label="Email"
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
              <AppInput label="Password" secureTextEntry value={field.value} onChangeText={field.onChange} error={fieldState.error?.message} />
            )}
          />
          <Controller
            control={control}
            name="confirmPassword"
            render={({ field, fieldState }) => (
              <AppInput
                label="Confirm password"
                secureTextEntry
                value={field.value}
                onChangeText={field.onChange}
                error={fieldState.error?.message}
              />
            )}
          />
          {formError ? <AppText tone="danger">{formError}</AppText> : null}
          <AppButton label="Create account" loading={formState.isSubmitting} onPress={handleSubmit(onSubmit)} />
        </View>
      </Screen>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  form: { gap: Spacing.md },
});
