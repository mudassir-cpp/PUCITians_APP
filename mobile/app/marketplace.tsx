import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';

import { AppButton } from '@/components/AppButton';
import { AppEmptyState } from '@/components/AppEmptyState';
import { AppHeader } from '@/components/AppHeader';
import { AppInput } from '@/components/AppInput';
import { AppText } from '@/components/AppText';
import { Screen } from '@/components/Screen';
import { createListing, fetchMarketplace } from '@/services/api/campus';
import { Radius, Spacing } from '@/theme';
import { useTheme } from '@/theme/ThemeProvider';

export default function MarketplaceScreen() {
  const { colors } = useTheme();
  const [items, setItems] = useState<Array<Record<string, string | number>>>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');

  const load = useCallback(async () => {
    setItems(await fetchMarketplace());
  }, []);

  useFocusEffect(
    useCallback(() => {
      load().catch(() => undefined);
    }, [load]),
  );

  return (
    <>
      <AppHeader title="Marketplace" onBack={() => router.back()} />
      <Screen scroll>
        <AppText tone="secondary">Listings help students find each other. This app does not take payments.</AppText>
        <View style={styles.form}>
          <AppInput label="Title" value={title} onChangeText={setTitle} />
          <AppInput label="Description" value={description} onChangeText={setDescription} />
          <AppInput label="Price in PKR" value={price} onChangeText={setPrice} keyboardType="numeric" />
          <AppButton
            label="Publish listing"
            onPress={async () => {
              await createListing({
                title,
                description,
                price_pkr: Number(price || 0),
                category: 'Books',
                condition: 'Used',
              });
              setTitle('');
              setDescription('');
              setPrice('');
              await load();
            }}
          />
        </View>
        {items.length === 0 ? <AppEmptyState title="No listings" body="Student listings will appear here." /> : null}
        {items.map((item) => (
          <View key={String(item.id)} style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <AppText weight="semibold">{String(item.title)}</AppText>
            <AppText tone="secondary">{String(item.description ?? '')}</AppText>
            <AppText tone="primary" weight="semibold">
              Rs {String(item.price_pkr)}
            </AppText>
          </View>
        ))}
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  form: { gap: Spacing.sm, marginVertical: Spacing.md },
  card: { borderWidth: StyleSheet.hairlineWidth, borderRadius: Radius.lg, padding: Spacing.md, gap: 4, marginBottom: Spacing.sm },
});
