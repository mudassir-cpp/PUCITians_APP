import { StyleSheet, Text, View } from 'react-native';

export default function LoginScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>PUCITians</Text>
      <Text style={styles.subtitle}>Academic Hub for PUCIT Students</Text>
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
  },
});
