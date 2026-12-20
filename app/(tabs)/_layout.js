import { Tabs } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { colors } from '../../components/ui';

export default function TabsLayout() {
  const { profile } = useAuth();
  const role = profile?.role || 'Student';

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.card, borderBottomWidth: 1, borderBottomColor: colors.line },
        headerShadowVisible: false,
        headerTitleStyle: { fontWeight: '600', color: colors.ink },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontWeight: '600', fontSize: 11 },
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopWidth: 1,
          borderTopColor: colors.line,
          height: 64,
          paddingTop: 6,
        },
      }}
    >
      <Tabs.Screen name="classes" options={{ title: 'Classes' }} />
      <Tabs.Screen name="todo" options={{ title: 'To-do', href: role === 'Student' ? undefined : null }} />
      <Tabs.Screen name="wiki" options={{ title: 'Wiki' }} />
      <Tabs.Screen name="review" options={{ title: 'Review', href: role === 'Admin' ? undefined : null }} />
      <Tabs.Screen name="people" options={{ title: 'People', href: role === 'Admin' ? undefined : null }} />
      <Tabs.Screen name="more" options={{ title: 'More' }} />
    </Tabs>
  );
}
