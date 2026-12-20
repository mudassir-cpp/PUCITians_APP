import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { AppAvatar } from '@/components/AppAvatar';
import { AppButton } from '@/components/AppButton';
import { AppHeader } from '@/components/AppHeader';
import { AppInput } from '@/components/AppInput';
import { AppText } from '@/components/AppText';
import { ListRow } from '@/components/ListRow';
import { Screen } from '@/components/Screen';
import { createGroup, openConversation, searchCampus } from '@/services/api/campus';
import { ApiError } from '@/services/api/client';
import { Spacing } from '@/theme';
import { useTheme } from '@/theme/ThemeProvider';

type Person = { id: string; full_name: string };

export default function NewMessageScreen() {
  const { colors } = useTheme();
  const [query, setQuery] = useState('');
  const [people, setPeople] = useState<Person[]>([]);
  const [selected, setSelected] = useState<Person[]>([]);
  const [groupName, setGroupName] = useState('');
  const [error, setError] = useState<string | null>(null);

  function toggle(person: Person) {
    setSelected((current) =>
      current.some((item) => item.id === person.id) ? current.filter((item) => item.id !== person.id) : [...current, person],
    );
  }

  return (
    <>
      <AppHeader title="New message" onBack={() => router.back()} />
      <Screen scroll padded={false}>
        <View style={styles.search}>
          <AppInput
            label="Find a student"
            value={query}
            onChangeText={async (value) => {
              setQuery(value);
              if (value.trim().length < 2) return;
              const result = await searchCampus(value.trim());
              setPeople(result.students);
            }}
          />
        </View>
        {people.map((person) => {
          const chosen = selected.some((item) => item.id === person.id);
          return (
            <View key={person.id} style={{ backgroundColor: colors.surface }}>
              <ListRow
                title={person.full_name}
                subtitle={chosen ? 'Selected' : 'Tap to select'}
                leading={<AppAvatar name={person.full_name} size={40} />}
                onPress={() => toggle(person)}
              />
            </View>
          );
        })}
        <View style={styles.actions}>
          {selected.length === 1 ? (
            <AppButton
              label={`Message ${selected[0].full_name}`}
              onPress={async () => {
                const conversation = await openConversation(selected[0].id);
                router.replace(`/messages/${conversation.id}`);
              }}
            />
          ) : null}
          {selected.length > 1 ? (
            <View style={styles.group}>
              <AppInput label="Group name" value={groupName} onChangeText={setGroupName} />
              <AppButton
                label="Create group"
                onPress={async () => {
                  setError(null);
                  try {
                    const conversation = await createGroup(groupName.trim(), selected.map((item) => item.id));
                    router.replace(`/messages/${conversation.id}`);
                  } catch (err) {
                    setError(err instanceof ApiError ? err.message : 'Could not create the group.');
                  }
                }}
              />
            </View>
          ) : null}
          {error ? <AppText tone="danger">{error}</AppText> : null}
        </View>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  search: { padding: Spacing.md },
  actions: { padding: Spacing.md, gap: Spacing.sm },
  group: { gap: Spacing.sm },
});
