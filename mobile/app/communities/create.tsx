import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { AppButton } from '@/components/AppButton';
import { AppHeader } from '@/components/AppHeader';
import { AppInput } from '@/components/AppInput';
import { AppText } from '@/components/AppText';
import { Screen } from '@/components/Screen';
import { createCommunity } from '@/services/api/campus';
import { ApiError } from '@/services/api/client';
import { Spacing } from '@/theme';

export default function CreateCommunityScreen() {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Academic');
  const [error, setError] = useState<string | null>(null);

  return (
    <>
      <AppHeader title="Create community" onBack={() => router.back()} />
      <Screen scroll>
        <View style={styles.form}>
          <AppInput label="Community name" value={name} onChangeText={setName} />
          <AppInput label="Description" value={description} onChangeText={setDescription} multiline />
          <AppInput label="Category" value={category} onChangeText={setCategory} />
          {error ? <AppText tone="danger">{error}</AppText> : null}
          <AppButton
            label="Create"
            onPress={async () => {
              try {
                const community = await createCommunity({ name, description, category, visibility: 'public' });
                router.replace(`/communities/${community.id}`);
              } catch (err) {
                setError(err instanceof ApiError ? err.message : 'Could not create the community.');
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
