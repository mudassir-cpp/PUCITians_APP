import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { Link } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { Button, Field, Screen, colors } from '../components/ui';
import { messageOf } from '../lib/query';
import { hasSupabaseConfig } from '../DB/lib/supabase';

export default function LoginScreen() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function onLogin() {
    setBusy(true);
    setError('');
    try {
      await signIn(email.trim(), password);
    } catch (err) {
      setError(messageOf(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: 24, paddingTop: 72 }}>
          <View style={{ backgroundColor: colors.accent, borderRadius: 8, padding: 20, marginBottom: 18 }}>
            <Text style={{ color: '#fff', fontSize: 28, fontWeight: '600' }}>PUCITians</Text>
            <Text style={{ color: 'rgba(255,255,255,0.9)', marginTop: 6 }}>PUCIT classes, marks, and wiki in one app.</Text>
          </View>
          {!hasSupabaseConfig() ? <Text style={{ color: colors.danger, marginTop: 12 }}>Add the Supabase URL and key in .env.</Text> : null}
          <Field
            style={{ marginTop: 22 }}
            placeholder="Email"
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />
          <Field placeholder="Password" secureTextEntry value={password} onChangeText={setPassword} />
          {error ? <Text style={{ color: colors.danger, marginBottom: 10 }}>{error}</Text> : null}
          <Button label={busy ? 'Signing in…' : 'Sign in'} onPress={onLogin} disabled={busy} />
          <Link href="/signup" style={{ color: colors.accent, fontWeight: '700', marginTop: 8 }}>Create account</Link>
          <Link href="/forgot" style={{ color: colors.muted, marginTop: 10 }}>Forgot password</Link>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
