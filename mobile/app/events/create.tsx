import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { AppButton } from '@/components/AppButton';
import { AppHeader } from '@/components/AppHeader';
import { AppInput } from '@/components/AppInput';
import { AppText } from '@/components/AppText';
import { Screen } from '@/components/Screen';
import { createEvent } from '@/services/api/campus';
import { ApiError } from '@/services/api/client';
import { Spacing } from '@/theme';

export default function CreateEventScreen() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [venue, setVenue] = useState('');
  const [category, setCategory] = useState('Workshops');
  const [startsAt, setStartsAt] = useState('');
  const [error, setError] = useState<string | null>(null);

  return (
    <>
      <AppHeader title="Create event" onBack={() => router.back()} />
      <Screen scroll>
        <View style={styles.form}>
          <AppInput label="Title" value={title} onChangeText={setTitle} />
          <AppInput label="Description" value={description} onChangeText={setDescription} multiline />
          <AppInput label="Venue" value={venue} onChangeText={setVenue} />
          <AppInput label="Category" value={category} onChangeText={setCategory} />
          <AppInput label="Start time, ISO format" value={startsAt} onChangeText={setStartsAt} placeholder="2026-12-24T10:00:00Z" />
          {error ? <AppText tone="danger">{error}</AppText> : null}
          <AppButton
            label="Publish event"
            onPress={async () => {
              try {
                const event = await createEvent({ title, description, venue, category, starts_at: startsAt });
                router.replace(`/events/${event.id}`);
              } catch (err) {
                setError(err instanceof ApiError ? err.message : 'Could not publish the event.');
              }
            }}
          />
        </View>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  form: { gap: Spacing.md },
});
