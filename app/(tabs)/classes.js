import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { classes } from '../../data/staticData';

export default function MyClassesScreen() {
  const { role } = useLocalSearchParams();

  return (
    <View style={styles.container}>
      <Text style={styles.role}>Signed in as: {role || 'student'}</Text>

      <FlatList
        data={classes}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <Pressable
            style={styles.card}
            onPress={() =>
              router.push({
                pathname: '/class/[id]',
                params: { id: item.id },
              })
            }
          >
            <Text style={styles.code}>{item.code}</Text>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.meta}>
              {item.teacher} · {item.section}
            </Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f7fb',
  },
  role: {
    paddingHorizontal: 16,
    paddingTop: 12,
    color: '#5a6a85',
    fontSize: 13,
  },
  list: {
    padding: 16,
    gap: 12,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e4e9f2',
  },
  code: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1a4f9c',
    marginBottom: 4,
  },
  name: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1a2b4a',
    marginBottom: 6,
  },
  meta: {
    fontSize: 13,
    color: '#5a6a85',
  },
});
