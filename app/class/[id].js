import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { announcements, classes, materials } from '../../data/staticData';

export default function ClassHomeScreen() {
  const { id } = useLocalSearchParams();
  const classItem = classes.find((item) => item.id === id);
  const classAnnouncements = announcements.filter((item) => item.classId === id);
  const classMaterials = materials.filter((item) => item.classId === id);

  if (!classItem) {
    return (
      <View style={styles.container}>
        <Text style={styles.empty}>Class not found.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.code}>{classItem.code}</Text>
      <Text style={styles.name}>{classItem.name}</Text>
      <Text style={styles.meta}>
        {classItem.teacher} · {classItem.section}
      </Text>

      <Pressable
        style={styles.markButton}
        onPress={() =>
          router.push({
            pathname: '/marksheet/[id]',
            params: { id: classItem.id },
          })
        }
      >
        <Text style={styles.markButtonText}>Open Marksheet</Text>
      </Pressable>

      <Text style={styles.section}>Announcements</Text>
      {classAnnouncements.length === 0 ? (
        <Text style={styles.empty}>No announcements yet.</Text>
      ) : (
        classAnnouncements.map((item) => (
          <View key={item.id} style={styles.card}>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.cardBody}>{item.body}</Text>
            <Text style={styles.cardMeta}>{item.date}</Text>
          </View>
        ))
      )}

      <Text style={styles.section}>Materials</Text>
      {classMaterials.length === 0 ? (
        <Text style={styles.empty}>No materials yet.</Text>
      ) : (
        classMaterials.map((item) => (
          <View key={item.id} style={styles.card}>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.cardMeta}>
              {item.type} · {item.link}
            </Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f7fb',
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  code: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1a4f9c',
  },
  name: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1a2b4a',
    marginTop: 4,
  },
  meta: {
    fontSize: 14,
    color: '#5a6a85',
    marginTop: 6,
    marginBottom: 16,
  },
  markButton: {
    backgroundColor: '#1a4f9c',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 20,
  },
  markButtonText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 15,
  },
  section: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1a2b4a',
    marginBottom: 10,
    marginTop: 8,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e4e9f2',
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1a2b4a',
    marginBottom: 6,
  },
  cardBody: {
    fontSize: 14,
    color: '#3d4d66',
    marginBottom: 6,
  },
  cardMeta: {
    fontSize: 12,
    color: '#8a97ad',
  },
  empty: {
    color: '#8a97ad',
    marginBottom: 12,
  },
});
