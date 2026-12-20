import { Pressable, ScrollView, Text } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { Card, Muted, Screen, Title, colors } from '../../components/ui';

const links = [
  ['Material', '/material'],
  ['Today', '/today'],
  ['Calendar', '/calendar'],
  ['Search', '/search'],
  ['Profile', '/profile'],
];

export default function MoreScreen() {
  const { profile, signOut } = useAuth();
  const items = profile?.role === 'Admin' ? [...links, ['Activity', '/activity']] : links;

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <Title>More</Title>
        <Muted>{profile?.full_name} · {profile?.role}</Muted>
        {items.map(([label, href]) => (
          <Pressable key={href} onPress={() => router.push(href)}>
            <Card>
              <Text style={{ color: colors.ink, fontWeight: '800' }}>{label}</Text>
            </Card>
          </Pressable>
        ))}
        <Pressable onPress={signOut}>
          <Card>
            <Text style={{ color: colors.danger, fontWeight: '800' }}>Sign out</Text>
          </Card>
        </Pressable>
      </ScrollView>
    </Screen>
  );
}
