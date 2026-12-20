import { useCallback, useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';

import { AppButton } from '@/components/AppButton';
import { AppEmptyState } from '@/components/AppEmptyState';
import { AppHeader } from '@/components/AppHeader';
import { AppText } from '@/components/AppText';
import { Screen } from '@/components/Screen';
import { fetchOpportunities } from '@/services/api/campus';
import { Radius, Spacing } from '@/theme';
import { useTheme } from '@/theme/ThemeProvider';

export default function OpportunitiesScreen() {
  const { colors } = useTheme();
  const [items, setItems] = useState<Array<{ id: string; title: string; organization: string; category: string; apply_url: string; description: string }>>([]);

  useFocusEffect(
    useCallback(() => {
      fetchOpportunities().then(setItems).catch(() => undefined);
    }, []),
  );

  return (
    <>
      <AppHeader title="Opportunities" onBack={() => router.back()} />
      <Screen scroll>
        {items.length === 0 ? <AppEmptyState title="No opportunities" body="Internships, hackathons, and scholarships will appear here." /> : null}
        {items.map((item) => (
          <View key={item.id} style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <AppText variant="caption" tone="primary" weight="semibold">
              {item.category}
            </AppText>
            <AppText weight="semibold">{item.title}</AppText>
            <AppText tone="secondary">{item.organization}</AppText>
            <AppText tone="secondary">{item.description}</AppText>
            <AppButton label="Open application" variant="secondary" onPress={() => Linking.openURL(item.apply_url)} />
          </View>
        ))}
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: StyleSheet.hairlineWidth, borderRadius: Radius.lg, padding: Spacing.md, gap: Spacing.xs, marginBottom: Spacing.sm },
});
