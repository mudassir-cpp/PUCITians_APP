import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { AppButton } from '@/components/AppButton';
import { AppHeader } from '@/components/AppHeader';
import { AppInput } from '@/components/AppInput';
import { AppSegment } from '@/components/AppSegment';
import { AppText } from '@/components/AppText';
import { Screen } from '@/components/Screen';
import { createClass } from '@/services/api/classroom';
import { ApiError } from '@/services/api/client';
import { Spacing } from '@/theme';

const programs = [
  { id: 'SE', label: 'SE' },
  { id: 'CS', label: 'CS' },
  { id: 'IT', label: 'IT' },
  { id: 'AI', label: 'AI' },
] as const;

const sections = [
  { id: 'M', label: 'Morning' },
  { id: 'A', label: 'Afternoon' },
  { id: 'B', label: 'Both' },
] as const;

export default function CreateClassScreen() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [program, setProgram] = useState<(typeof programs)[number]['id']>('SE');
  const [section, setSection] = useState<(typeof sections)[number]['id']>('M');
  const [batch, setBatch] = useState('24');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function onCreate() {
    setError(null);
    setSaving(true);
    try {
      const created = await createClass({
        title,
        description,
        program,
        section,
        batch: Number(batch),
      });
      router.replace(`/classroom/${created.id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not create the class.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <AppHeader title="Create class" onBack={() => router.back()} />
      <Screen scroll>
        <View style={styles.form}>
          <AppInput label="Class name" value={title} onChangeText={setTitle} />
          <AppInput label="Description" value={description} onChangeText={setDescription} multiline />
          <AppText variant="bodySmall" weight="medium" tone="secondary">
            Program
          </AppText>
          <AppSegment options={programs} value={program} onChange={setProgram} />
          <AppInput label="Batch" value={batch} onChangeText={setBatch} keyboardType="number-pad" />
          <AppText variant="bodySmall" weight="medium" tone="secondary">
            Section
          </AppText>
          <AppSegment options={sections} value={section} onChange={setSection} />
          <AppText variant="bodySmall" tone="secondary">
            Students whose roll number matches this program, batch, and section join automatically.
          </AppText>
          {error ? <AppText tone="danger">{error}</AppText> : null}
          <AppButton label="Create class" onPress={onCreate} loading={saving} />
        </View>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  form: { gap: Spacing.sm },
});
