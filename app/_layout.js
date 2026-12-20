import { ActivityIndicator, View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { colors } from '../components/ui';

function RootStack() {
  const { session, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  return (
      <Stack screenOptions={{ headerStyle: { backgroundColor: colors.card, borderBottomWidth: 1, borderBottomColor: colors.line }, headerTintColor: colors.ink, headerTitleStyle: { fontWeight: '600' }, headerShadowVisible: false }}>
      <Stack.Protected guard={!!session}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="class/[id]" options={{ title: 'Class' }} />
        <Stack.Screen name="marksheet/[id]" options={{ title: 'Marksheet' }} />
        <Stack.Screen name="material" options={{ title: 'Material' }} />
        <Stack.Screen name="today" options={{ title: 'Today' }} />
        <Stack.Screen name="calendar" options={{ title: 'Calendar' }} />
        <Stack.Screen name="search" options={{ title: 'Search' }} />
        <Stack.Screen name="profile" options={{ title: 'Profile' }} />
        <Stack.Screen name="activity" options={{ title: 'Activity' }} />
      </Stack.Protected>
      <Stack.Protected guard={!session}>
        <Stack.Screen name="index" options={{ title: 'PUCITians', headerShown: false }} />
        <Stack.Screen name="signup" options={{ title: 'Create account' }} />
        <Stack.Screen name="forgot" options={{ title: 'Forgot password' }} />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="dark" />
      <RootStack />
    </AuthProvider>
  );
}
