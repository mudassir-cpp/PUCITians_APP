import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

export const colors = {
  bg: '#f8f9fa',
  card: '#ffffff',
  ink: '#202124',
  muted: '#5f6368',
  line: '#dadce0',
  accent: '#1a73e8',
  mint: '#188038',
  danger: '#d93025',
  chip: '#e8f0fe',
  light: '#ffffff',
  shade: '#dadce0',
};

export const classTones = ['#1a73e8', '#188038', '#e37400', '#d93025', '#007b83', '#9334e6'];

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
  return <View style={[styles.card, style]}>{children}</View>;
}

export function ClassCard({ id, code, title, meta, onPress }) {
  const tone = toneFor(id);
  return (
    <Pressable onPress={onPress} style={styles.classCard}>
      <View style={[styles.classBanner, { backgroundColor: tone }]}>
        <Text style={styles.classTitle}>{title}</Text>
        <Text style={styles.classCode}>{code}</Text>
      </View>
      <View style={styles.classBody}>
        <Text style={styles.classMeta}>{meta}</Text>
        <Text style={[styles.classOpen, { color: tone }]}>Open</Text>
      </View>
    </Pressable>
  );
}

export function Field({ style, ...props }) {
  return <TextInput placeholderTextColor={colors.muted} style={[styles.input, style]} {...props} />;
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
  title: { fontSize: 26, fontWeight: '600', color: colors.ink },
  muted: { color: colors.muted, fontSize: 14, marginTop: 4, lineHeight: 20 },
  card: {
    backgroundColor: colors.card,
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.line,
    marginBottom: 12,
  },
  classCard: {
    backgroundColor: colors.card,
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.line,
    marginBottom: 12,
  },
  classBanner: {
    minHeight: 88,
    paddingHorizontal: 16,
    paddingVertical: 16,
    justifyContent: 'flex-end',
  },
  classTitle: { color: '#fff', fontSize: 20, fontWeight: '600' },
  classCode: { color: 'rgba(255,255,255,0.88)', fontSize: 12, marginTop: 4 },
  classBody: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  classMeta: { color: colors.muted, fontSize: 13, flex: 1 },
  classOpen: { fontSize: 14, fontWeight: '600' },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 10,
    color: colors.ink,
    fontSize: 15,
  },
  button: {
    backgroundColor: colors.accent,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 8,
  },
  mint: { backgroundColor: colors.mint },
  danger: { backgroundColor: colors.danger },
  disabled: { opacity: 0.55 },
  buttonText: { color: '#fff', fontWeight: '600', fontSize: 15 },
  chip: {
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 12,
    paddingVertical: 7,
    marginRight: 8,
    marginBottom: 8,
  },
  chipActive: { backgroundColor: colors.chip, borderColor: colors.accent },
  chipText: { color: colors.muted, fontWeight: '600', fontSize: 13 },
  chipTextActive: { color: colors.accent },
});
