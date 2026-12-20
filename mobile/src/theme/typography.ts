export const Typography = {
  display: { fontSize: 32, lineHeight: 38, fontWeight: '600' as const },
  heading1: { fontSize: 24, lineHeight: 30, fontWeight: '600' as const },
  heading2: { fontSize: 20, lineHeight: 26, fontWeight: '600' as const },
  heading3: { fontSize: 18, lineHeight: 24, fontWeight: '600' as const },
  body: { fontSize: 16, lineHeight: 22, fontWeight: '400' as const },
  bodySmall: { fontSize: 14, lineHeight: 20, fontWeight: '400' as const },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '400' as const },
  button: { fontSize: 15, lineHeight: 20, fontWeight: '600' as const },
};

export type TextVariant = keyof typeof Typography;
