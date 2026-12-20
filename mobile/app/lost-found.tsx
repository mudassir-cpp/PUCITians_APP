import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';

import { AppButton } from '@/components/AppButton';
import { AppEmptyState } from '@/components/AppEmptyState';
import { AppHeader } from '@/components/AppHeader';
import { AppInput } from '@/components/AppInput';
import { AppText } from '@/components/AppText';
import { Screen } from '@/components/Screen';
import { createLostFound, fetchLostFound } from '@/services/api/campus';
import { Radius, Spacing } from '@/theme';
import { useTheme } from '@/theme/ThemeProvider';

export default function LostFoundScreen() {
  const { colors } = useTheme();
  const [items, setItems] = useState<Array<Record<string, string>>>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');

  const load = useCallback(async () => {
    setItems(await fetchLostFound());
  }, []);

  useFocusEffect(
    useCallback(() => {
      load().catch(() => undefined);
    }, [load]),
  );

  return (
    <>
      <AppHeader title="Lost and found" onBack={() => router.back()} />
      <Screen scroll>
        <View style={styles.form}>
          <AppInput label="Item" value={title} onChangeText={setTitle} />
          <AppInput label="Description" value={description} onChangeText={setDescription} />
          <AppInput label="Location" value={location} onChangeText={setLocation} />
          <AppButton
            label="Post lost item"
            onPress={async () => {
              await createLostFound({ title, kind: 'lost', description, location, contact_method: 'in_app' });
              setTitle('');
              setDescription('');
              setLocation('');
              await load();
            }}
          />
        </View>
        {items.length === 0 ? <AppEmptyState title="No listings" body="Lost and found posts will appear here." /> : null}
        {items.map((item) => (
          <View key={item.id} style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <AppText variant="caption" tone="primary" weight="semibold">
              {item.kind}
            </AppText>
            <AppText weight="semibold">{item.title}</AppText>
            <AppText tone="secondary">{item.description}</AppText>
            <AppText variant="caption" tone="muted">
              {item.location}
            </AppText>
          </View>
        ))}
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  form: { gap: Spacing.sm, marginBottom: Spacing.lg },
  card: { borderWidth: StyleSheet.hairlineWidth, borderRadius: Radius.lg, padding: Spacing.md, gap: 2, marginBottom: Spacing.sm },
});
