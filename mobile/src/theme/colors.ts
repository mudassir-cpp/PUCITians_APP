export const LightColors = {
  primary: '#1746A2',
  primaryLight: '#3978E8',
  primarySoft: '#EAF1FF',
  background: '#F0F2F5',
  surface: '#FFFFFF',
  surfaceSecondary: '#F0F2F5',
  textPrimary: '#172033',
  textSecondary: '#64748B',
  textMuted: '#94A3B8',
  border: '#E5E7EB',
  success: '#16A34A',
  warning: '#D97706',
  danger: '#DC2626',
  onPrimary: '#FFFFFF',
} as const;

export const DarkColors = {
  primary: '#78A6FF',
  primaryLight: '#A4C2FF',
  primarySoft: '#1C3155',
  background: '#0E1117',
  surface: '#161B24',
  surfaceSecondary: '#1C2330',
  textPrimary: '#F1F5F9',
  textSecondary: '#B0BDCE',
  textMuted: '#8492A6',
  border: '#303B4D',
  success: '#4ADE80',
  warning: '#FBBF24',
  danger: '#F87171',
  onPrimary: '#10141D',
} as const;

export type ThemeColors = { [K in keyof typeof LightColors]: string };
