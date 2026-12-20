import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { AppAvatar } from '@/components/AppAvatar';
import { AppHeader } from '@/components/AppHeader';
import { AppInput } from '@/components/AppInput';
import { AppText } from '@/components/AppText';
import { ListRow } from '@/components/ListRow';
import { Screen } from '@/components/Screen';
import { searchCampus } from '@/services/api/campus';
import { Spacing } from '@/theme';
import { useTheme } from '@/theme/ThemeProvider';

export default function SearchScreen() {
  const { colors } = useTheme();
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<Awaited<ReturnType<typeof searchCampus>> | null>(null);

  return (
    <>
      <AppHeader title="Search" onBack={() => router.back()} />
      <Screen scroll padded={false}>
        <View style={styles.search}>
          <AppInput
            label="Search campus"
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={async () => setResult(await searchCampus(query.trim()))}
          />
        </View>
        {result ? (
          <View>
            <AppText variant="heading3" style={styles.heading}>
              Students
            </AppText>
            {result.students.map((item) => (
              <View key={item.id} style={{ backgroundColor: colors.surface }}>
                <ListRow
                  title={item.full_name}
                  subtitle={item.department ?? 'PUCIT'}
                  leading={<AppAvatar name={item.full_name} size={40} />}
                  onPress={() => router.push(`/profile/${item.id}`)}
                />
              </View>
            ))}
            <AppText variant="heading3" style={styles.heading}>
              Communities
            </AppText>
            {result.communities.map((item) => (
              <View key={item.id} style={{ backgroundColor: colors.surface }}>
                <ListRow title={item.name} subtitle={`${item.member_count} members`} leading={<AppAvatar name={item.name} size={40} />} onPress={() => router.push(`/communities/${item.id}`)} />
              </View>
            ))}
            <AppText variant="heading3" style={styles.heading}>
              Events
            </AppText>
            {result.events.map((item) => (
              <View key={item.id} style={{ backgroundColor: colors.surface }}>
                <ListRow title={item.title} subtitle={item.venue} onPress={() => router.push(`/events/${item.id}`)} />
              </View>
            ))}
            <AppText variant="heading3" style={styles.heading}>
              Posts
            </AppText>
            {result.posts.map((item) => (
              <View key={item.id} style={{ backgroundColor: colors.surface }}>
                <ListRow title={item.body || 'Photo post'} subtitle={item.author.full_name} onPress={() => router.push(`/posts/${item.id}`)} />
              </View>
            ))}
            <AppText variant="heading3" style={styles.heading}>
              Opportunities
            </AppText>
            {result.opportunities.map((item) => (
              <View key={item.id} style={{ backgroundColor: colors.surface }}>
                <ListRow title={item.title} subtitle={item.organization} onPress={() => router.push('/opportunities')} />
              </View>
            ))}
          </View>
        ) : null}
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  search: { padding: Spacing.md },
  heading: { paddingHorizontal: Spacing.md, paddingTop: Spacing.md, paddingBottom: Spacing.xs },
});
