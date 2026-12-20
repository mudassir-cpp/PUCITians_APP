import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

export const colors = {
  bg: '#e6ebf2',
  card: '#e6ebf2',
  ink: '#1f2937',
  muted: '#5f6b7a',
  line: '#d5dde8',
  accent: '#1967d2',
  mint: '#188038',
  danger: '#d93025',
  chip: '#e6ebf2',
  light: '#f7f9fc',
  shade: '#b7c2d1',
};

export const classTones = ['#1967d2', '#188038', '#e37400', '#d93025', '#007b83', '#9334e6'];

export function toneFor(id) {
  const tones = classTones;
  return tones[Math.abs(Number(id) || 0) % tones.length];
}

export function Screen({ children, style }) {
  return <View style={[styles.screen, style]}>{children}</View>;
}

export function Title({ children }) {
  return <Text style={styles.title}>{children}</Text>;
}

export function Muted({ children }) {
  return <Text style={styles.muted}>{children}</Text>;
}

export function Card({ children, style }) {
  return (
    <View style={styles.neoLight}>
      <View style={[styles.card, style]}>{children}</View>
    </View>
  );
}

export function ClassCard({ id, code, title, meta, onPress }) {
  const tone = toneFor(id);
  return (
    <Pressable onPress={onPress} style={styles.neoLight}>
      <View style={styles.classCard}>
        <View style={[styles.classBanner, { backgroundColor: tone }]}>
          <Text style={styles.classCode}>{code}</Text>
          <Text style={styles.classTitle}>{title}</Text>
        </View>
        <View style={styles.classBody}>
          <Text style={styles.classMeta}>{meta}</Text>
          <Text style={[styles.classOpen, { color: tone }]}>Open class</Text>
        </View>
      </View>
    </Pressable>
  );
}

export function Field({ style, ...props }) {
  return (
    <View style={styles.fieldWrap}>
      <TextInput placeholderTextColor={colors.muted} style={[styles.input, style]} {...props} />
    </View>
  );
}

export function Button({ label, onPress, tone = 'accent', disabled }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.button,
        tone === 'mint' && styles.mint,
        tone === 'danger' && styles.danger,
        disabled && styles.disabled,
      ]}
    >
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

export function Chip({ label, active, onPress }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, active && styles.chipActive]}>
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  title: { fontSize: 28, fontWeight: '700', color: colors.ink, letterSpacing: -0.4 },
  muted: { color: colors.muted, fontSize: 13, marginTop: 4, lineHeight: 18 },
  neoLight: {
    borderRadius: 22,
    backgroundColor: colors.bg,
    shadowColor: colors.light,
    shadowOffset: { width: -6, height: -6 },
    shadowOpacity: 1,
    shadowRadius: 10,
    marginBottom: 14,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 22,
    padding: 16,
    shadowColor: colors.shade,
    shadowOffset: { width: 8, height: 8 },
    shadowOpacity: 0.7,
    shadowRadius: 12,
    elevation: 5,
  },
  classCard: {
    backgroundColor: colors.card,
    borderRadius: 22,
    overflow: 'hidden',
    shadowColor: colors.shade,
    shadowOffset: { width: 8, height: 8 },
    shadowOpacity: 0.7,
    shadowRadius: 12,
    elevation: 5,
  },
  classBanner: {
    minHeight: 92,
    paddingHorizontal: 16,
    paddingVertical: 16,
    justifyContent: 'flex-end',
  },
  classCode: { color: 'rgba(255,255,255,0.86)', fontSize: 12, fontWeight: '700', marginBottom: 4 },
  classTitle: { color: '#fff', fontSize: 20, fontWeight: '700' },
  classBody: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  classMeta: { color: colors.muted, fontSize: 13, flex: 1 },
  classOpen: { fontSize: 13, fontWeight: '700' },
  fieldWrap: {
    borderRadius: 16,
    backgroundColor: colors.bg,
    shadowColor: colors.shade,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 0.55,
    shadowRadius: 8,
    elevation: 2,
    marginBottom: 12,
  },
  input: {
    backgroundColor: colors.bg,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: colors.ink,
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#dfe6ef',
  },
  button: {
    backgroundColor: colors.accent,
    borderRadius: 16,
    paddingVertical: 13,
    alignItems: 'center',
    marginBottom: 10,
    shadowColor: '#0d47a1',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 3,
  },
  mint: { backgroundColor: colors.mint, shadowColor: '#0d652d' },
  danger: { backgroundColor: colors.danger, shadowColor: '#a50e0e' },
  disabled: { opacity: 0.55 },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  chip: {
    backgroundColor: colors.bg,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginRight: 8,
    marginBottom: 8,
    shadowColor: colors.shade,
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 0.45,
    shadowRadius: 5,
    elevation: 2,
  },
  chipActive: { backgroundColor: colors.accent, shadowColor: '#0d47a1' },
  chipText: { color: colors.ink, fontWeight: '700', fontSize: 13 },
  chipTextActive: { color: '#fff' },
});
