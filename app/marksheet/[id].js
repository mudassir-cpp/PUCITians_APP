import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { classes, marks } from '../../data/staticData';

export default function MarksheetScreen() {
  const { id } = useLocalSearchParams();
  const classItem = classes.find((item) => item.id === id);
  const rows = marks.filter((item) => item.classId === id);

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>
        {classItem ? `${classItem.code} marksheet` : 'Marksheet'}
      </Text>
      <Text style={styles.note}>Only fields allowed for this student are shown (static sample).</Text>

      <FlatList
        data={rows}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.empty}>No marks available yet.</Text>}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={styles.field}>{item.field}</Text>
            <Text style={styles.value}>{item.value}</Text>
          </View>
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
  heading: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a2b4a',
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  note: {
    fontSize: 13,
    color: '#5a6a85',
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 8,
  },
  list: {
    padding: 16,
    gap: 10,
  },
  row: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e4e9f2',
  },
  field: {
    fontSize: 14,
    color: '#5a6a85',
    marginBottom: 4,
  },
  value: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a2b4a',
  },
  empty: {
    color: '#8a97ad',
  },
});
