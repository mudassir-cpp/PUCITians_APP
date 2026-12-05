import { useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { classes as seedClasses, pendingPosts as seedPending } from '../../data/staticData';

export default function AdminScreen() {
  const [classList, setClassList] = useState(seedClasses);
  const [pending, setPending] = useState(seedPending);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [teacher, setTeacher] = useState('');
  const [info, setInfo] = useState('');

  function createClass() {
    if (!code.trim() || !name.trim() || !teacher.trim()) {
      setInfo('Fill code, name, and teacher.');
      return;
    }

    const newClass = {
      id: `local-${Date.now()}`,
      code: code.trim(),
      name: name.trim(),
      teacher: teacher.trim(),
      section: 'Morning',
    };

    setClassList((current) => [newClass, ...current]);
    setCode('');
    setName('');
    setTeacher('');
    setInfo('Class added locally (static demo only).');
  }

  function approvePost(id) {
    setPending((current) => current.filter((item) => item.id !== id));
    setInfo('Post approved locally.');
  }

  function rejectPost(id) {
    setPending((current) => current.filter((item) => item.id !== id));
    setInfo('Post rejected locally.');
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={pending}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View>
            <Text style={styles.section}>Create class</Text>
            <TextInput
              style={styles.input}
              placeholder="Class code (e.g. SE-401)"
              value={code}
              onChangeText={setCode}
            />
            <TextInput
              style={styles.input}
              placeholder="Class name"
              value={name}
              onChangeText={setName}
            />
            <TextInput
              style={styles.input}
              placeholder="Teacher name"
              value={teacher}
              onChangeText={setTeacher}
            />
            <Pressable style={styles.button} onPress={createClass}>
              <Text style={styles.buttonText}>Create class</Text>
            </Pressable>
            {info ? <Text style={styles.info}>{info}</Text> : null}

            <Text style={styles.section}>Classes (local)</Text>
            {classList.map((item) => (
              <View key={item.id} style={styles.card}>
                <Text style={styles.cardTitle}>
                  {item.code} — {item.name}
                </Text>
                <Text style={styles.cardMeta}>{item.teacher}</Text>
              </View>
            ))}

            <Text style={styles.section}>Pending posts</Text>
          </View>
        }
        ListEmptyComponent={<Text style={styles.empty}>No pending posts.</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.cardBody}>{item.body}</Text>
            <Text style={styles.cardMeta}>{item.author}</Text>
            <View style={styles.actions}>
              <Pressable style={styles.approve} onPress={() => approvePost(item.id)}>
                <Text style={styles.actionText}>Approve</Text>
              </Pressable>
              <Pressable style={styles.reject} onPress={() => rejectPost(item.id)}>
                <Text style={styles.actionText}>Reject</Text>
              </Pressable>
            </View>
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
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  section: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1a2b4a',
    marginBottom: 10,
    marginTop: 8,
  },
  input: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d7deea',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 10,
    fontSize: 15,
  },
  button: {
    backgroundColor: '#1a4f9c',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 10,
  },
  buttonText: {
    color: '#ffffff',
    fontWeight: '600',
  },
  info: {
    color: '#1a4f9c',
    fontSize: 13,
    marginBottom: 8,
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
    marginBottom: 4,
  },
  cardBody: {
    fontSize: 14,
    color: '#3d4d66',
    marginBottom: 6,
  },
  cardMeta: {
    fontSize: 12,
    color: '#8a97ad',
    marginBottom: 8,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  approve: {
    backgroundColor: '#1f7a4d',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  reject: {
    backgroundColor: '#a33b3b',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  actionText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 13,
  },
  empty: {
    color: '#8a97ad',
    marginBottom: 12,
  },
});
