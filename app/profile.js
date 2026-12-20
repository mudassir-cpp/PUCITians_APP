import { useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../DB/lib/supabase';
import { Button, Field, Muted, Screen, Title, colors } from '../components/ui';
import { messageOf, must } from '../lib/query';

export default function ProfileScreen() {
  const { profile, refreshProfile } = useAuth();
  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  async function saveName() {
    try {
      await must(supabase.from('profiles').update({ full_name: fullName.trim() }).eq('id', profile.id));
      await refreshProfile();
      setMessage('Profile saved.');
    } catch (err) {
      setMessage(messageOf(err));
    }
  }

  async function savePassword() {
    const { error } = await supabase.auth.updateUser({ password });
    setMessage(error ? messageOf(error) : 'Password updated.');
    setPassword('');
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <Title>Profile</Title>
        <Muted>{profile?.email} · {profile?.role}</Muted>
        <Muted>{profile?.roll_number || 'No roll number'}</Muted>
        <Field placeholder="Full name" value={fullName} onChangeText={setFullName} />
        <Button label="Save name" onPress={saveName} />
        <Field placeholder="New password" secureTextEntry value={password} onChangeText={setPassword} />
        <Button label="Change password" tone="mint" onPress={savePassword} />
        {message ? <Text style={{ color: colors.ink }}>{message}</Text> : null}
      </ScrollView>
    </Screen>
  );
}
