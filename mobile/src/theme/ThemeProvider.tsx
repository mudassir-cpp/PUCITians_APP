import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

import { useUiStore } from '@/store/ui';

import { DarkColors, LightColors, type ThemeColors } from './colors';

type ThemeContextValue = {
  colors: ThemeColors;
  scheme: 'light' | 'dark';
};

const ThemeContext = createContext<ThemeContextValue>({
  colors: LightColors,
  scheme: 'light',
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme() === 'dark' ? 'dark' : 'light';
  const appearance = useUiStore((state) => state.appearance);
  const scheme: 'light' | 'dark' = appearance === 'system' ? system : appearance;
  const value = useMemo<ThemeContextValue>(
    () => ({
      scheme,
      colors: scheme === 'dark' ? DarkColors : LightColors,
    }),
    [scheme],
  );
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
