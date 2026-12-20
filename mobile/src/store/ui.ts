import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

const ONBOARDING_KEY = 'pucit.onboarding.done';
const APPEARANCE_KEY = 'pucit.appearance';

export type Appearance = 'system' | 'light' | 'dark';

type UiState = {
  onboardingReady: boolean;
  onboardingDone: boolean;
  appearance: Appearance;
  hydrateOnboarding: () => Promise<void>;
  finishOnboarding: () => Promise<void>;
  setAppearance: (appearance: Appearance) => Promise<void>;
};

export const useUiStore = create<UiState>((set) => ({
  onboardingReady: false,
  onboardingDone: false,
  appearance: 'system',
  hydrateOnboarding: async () => {
    const [onboarding, appearance] = await Promise.all([
      AsyncStorage.getItem(ONBOARDING_KEY),
      AsyncStorage.getItem(APPEARANCE_KEY),
    ]);
    set({
      onboardingReady: true,
      onboardingDone: onboarding === '1',
      appearance: appearance === 'light' || appearance === 'dark' ? appearance : 'system',
    });
  },
  finishOnboarding: async () => {
    await AsyncStorage.setItem(ONBOARDING_KEY, '1');
    set({ onboardingDone: true });
  },
  setAppearance: async (appearance) => {
    await AsyncStorage.setItem(APPEARANCE_KEY, appearance);
    set({ appearance });
  },
}));
