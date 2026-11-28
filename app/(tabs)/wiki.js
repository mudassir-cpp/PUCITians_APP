import { StyleSheet, Text, View } from 'react-native';

export default function WikiScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Wiki / posts</Text>
      <Text style={styles.meta}>Approved campus guides will show here.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f7fb',
    padding: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a2b4a',
    marginBottom: 8,
  },
  meta: {
    color: '#5a6a85',
  },
});
