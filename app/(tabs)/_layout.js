import { Tabs } from 'expo-router';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: '#f5f7fb' },
        headerTitleStyle: { fontWeight: '700', color: '#1a2b4a' },
        tabBarActiveTintColor: '#1a4f9c',
        tabBarInactiveTintColor: '#8a97ad',
      }}
    >
      <Tabs.Screen name="classes" options={{ title: 'My Classes' }} />
      <Tabs.Screen name="wiki" options={{ title: 'Wiki' }} />
      <Tabs.Screen name="admin" options={{ title: 'Admin' }} />
    </Tabs>
  );
}
