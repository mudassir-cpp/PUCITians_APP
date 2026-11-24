import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack>
        <Stack.Screen name="index" options={{ title: 'PUCITians' }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="class/[id]" options={{ title: 'Class Home' }} />
        <Stack.Screen name="marksheet/[id]" options={{ title: 'Marksheet' }} />
      </Stack>
    </>
  );
}
