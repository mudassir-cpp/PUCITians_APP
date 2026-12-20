import { useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { supabase } from '../DB/lib/supabase';
import { Button, Field, Muted, Screen, Title, colors } from '../components/ui';
import { messageOf } from '../lib/query';

export default function ForgotScreen() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  async function onSend() {
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
    setMessage(error ? messageOf(error) : 'If that account exists, Supabase sent a reset email.');
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Title>Forgot password</Title>
        <Muted>Enter the PUCIT email for this account.</Muted>
        <Field placeholder="Email" autoCapitalize="none" value={email} onChangeText={setEmail} />
        <Button label="Send reset email" onPress={onSend} />
        {message ? <Text style={{ color: colors.ink }}>{message}</Text> : null}
      </ScrollView>
    </Screen>
  );
}
