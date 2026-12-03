import { useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { wikiPosts } from '../../data/staticData';

export default function WikiScreen() {
  const [posts, setPosts] = useState(wikiPosts);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [message, setMessage] = useState('');

  function submitDraft() {
    if (!title.trim() || !body.trim()) {
      setMessage('Please enter a title and body.');
      return;
    }

    const draft = {
      id: `local-${Date.now()}`,
      title: title.trim(),
      body: body.trim(),
      author: 'You',
      status: 'pending',
    };

    setPosts((current) => [draft, ...current]);
    setTitle('');
    setBody('');
    setMessage('Draft saved locally (not sent to a server).');
  }

  return (
    <View style={styles.container}>
      <Text style={styles.section}>Approved posts</Text>
      <FlatList
        data={posts.filter((item) => item.status === 'approved')}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.empty}>No posts yet.</Text>}
        ListFooterComponent={
          <View style={styles.form}>
            <Text style={styles.section}>Submit a draft</Text>
            <TextInput
              style={styles.input}
              placeholder="Title"
              value={title}
              onChangeText={setTitle}
            />
            <TextInput
              style={[styles.input, styles.multiline]}
              placeholder="Write your guide..."
              value={body}
              onChangeText={setBody}
              multiline
            />
            <Pressable style={styles.button} onPress={submitDraft}>
              <Text style={styles.buttonText}>Submit draft</Text>
            </Pressable>
            {message ? <Text style={styles.message}>{message}</Text> : null}

            <Text style={[styles.section, styles.pendingHeading]}>Your local drafts</Text>
            {posts
              .filter((item) => item.status === 'pending')
              .map((item) => (
                <View key={item.id} style={styles.card}>
                  <Text style={styles.cardTitle}>{item.title}</Text>
                  <Text style={styles.cardBody}>{item.body}</Text>
                  <Text style={styles.cardMeta}>Pending · {item.author}</Text>
                </View>
              ))}
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.cardBody}>{item.body}</Text>
            <Text style={styles.cardMeta}>
              {item.author} · {item.status}
            </Text>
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
  section: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1a2b4a',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  pendingHeading: {
    paddingHorizontal: 0,
    marginTop: 8,
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 32,
    gap: 10,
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
  form: {
    marginTop: 12,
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
  multiline: {
    minHeight: 90,
    textAlignVertical: 'top',
  },
  button: {
    backgroundColor: '#1a4f9c',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: '#ffffff',
    fontWeight: '600',
  },
  message: {
    marginTop: 10,
    color: '#1a4f9c',
    fontSize: 13,
  },
  empty: {
    color: '#8a97ad',
  },
});
