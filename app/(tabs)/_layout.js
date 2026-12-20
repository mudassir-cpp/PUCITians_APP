import { Tabs } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { colors } from '../../components/ui';

export default function TabsLayout() {
  const { profile } = useAuth();
  const role = profile?.role || 'Student';

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.bg },
        headerShadowVisible: false,
        headerTitleStyle: { fontWeight: '700', color: colors.ink },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          backgroundColor: colors.bg,
          borderTopWidth: 0,
          elevation: 12,
          shadowColor: colors.shade,
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.35,
          shadowRadius: 10,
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
