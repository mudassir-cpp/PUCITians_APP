import { Redirect } from 'expo-router';

import { useAuthStore } from '@/store/auth';
import { useUiStore } from '@/store/ui';

export default function Index() {
  const onboardingDone = useUiStore((state) => state.onboardingDone);
  const user = useAuthStore((state) => state.user);

  if (!onboardingDone) return <Redirect href="/onboarding" />;
  if (!user) return <Redirect href="/(auth)/welcome" />;
  return <Redirect href="/(tabs)" />;
}
