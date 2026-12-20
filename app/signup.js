import { useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { Button, Chip, Field, Muted, Screen, Title, colors } from '../components/ui';
import { messageOf } from '../lib/query';
import { parseRoll } from '../lib/roll';

export default function SignupScreen() {
  const { signUp } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Student');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function onSignup() {
    setMessage('');
    if (!fullName.trim() || !email.trim().toLowerCase().endsWith('@pucit.edu.pk') || password.length < 6) {
      setMessage('Use your PUCIT email, name, and a password of at least 6 characters.');
      return;
    }
    if (role === 'Student' && !parseRoll(rollNumber)) {
      setMessage('Roll number should look like BSEF24M015.');
      return;
    }
    setBusy(true);
    try {
      const data = await signUp({
        email: email.trim().toLowerCase(),
        password,
        fullName: fullName.trim(),
        rollNumber: rollNumber.trim().toUpperCase(),
        role,
      });
      if (!data.session) {
        setMessage('Account created. Confirm the email, or turn off Confirm email in Supabase Auth.');
      }
    } catch (err) {
      setMessage(messageOf(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Title>Create account</Title>
        <Muted>Student or Teacher / TA. Admin accounts are created separately.</Muted>
        <Field placeholder="Full name" value={fullName} onChangeText={setFullName} />
        <Field placeholder="Email" autoCapitalize="none" value={email} onChangeText={setEmail} />
        <Field placeholder="Roll number" autoCapitalize="characters" value={rollNumber} onChangeText={setRollNumber} />
        <Field placeholder="Password" secureTextEntry value={password} onChangeText={setPassword} />
        <Chip label="Student" active={role === 'Student'} onPress={() => setRole('Student')} />
        <Chip label="Teacher / TA" active={role === 'Teacher'} onPress={() => setRole('Teacher')} />
        {message ? <Text style={{ color: colors.accent, marginVertical: 8 }}>{message}</Text> : null}
        <Button label={busy ? 'Creating…' : 'Create account'} onPress={onSignup} disabled={busy} />
      </ScrollView>
    </Screen>
  );
}
