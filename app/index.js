import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';

function continueAs(role) {
  router.replace({ pathname: '/(tabs)/classes', params: { role } });
}

export default function LoginScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>PUCITians</Text>
      <Text style={styles.subtitle}>Academic Hub for PUCIT Students</Text>
      <Text style={styles.hint}>Static demo login — no Google account needed yet</Text>

      <Pressable style={styles.button} onPress={() => continueAs('student')}>
        <Text style={styles.buttonText}>Continue as Student</Text>
      </Pressable>

      <Pressable style={[styles.button, styles.secondary]} onPress={() => continueAs('ta')}>
        <Text style={styles.buttonText}>Continue as TA</Text>
      </Pressable>

      <Pressable style={[styles.button, styles.secondary]} onPress={() => continueAs('admin')}>
        <Text style={styles.buttonText}>Continue as Admin</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f7fb',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1a2b4a',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: '#5a6a85',
    textAlign: 'center',
    marginBottom: 8,
  },
  hint: {
    fontSize: 13,
    color: '#8a97ad',
    textAlign: 'center',
    marginBottom: 28,
  },
  button: {
    width: '100%',
    maxWidth: 320,
    backgroundColor: '#1a4f9c',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 12,
  },
  secondary: {
    backgroundColor: '#2f6fb5',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});
