import { useCallback, useEffect, useRef, useState } from 'react';

import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';

import { AppHeader } from '@/components/AppHeader';
import { AppText } from '@/components/AppText';
import { ChatComposer } from '@/components/ChatComposer';
import { MessageBubble } from '@/components/MessageBubble';
import { fetchConversation, fetchMessages, sendMessage } from '@/services/api/campus';
import { ApiError, readAccessToken } from '@/services/api/client';
import { chatSocketUrl } from '@/services/websocket/chat';
import { useAuthStore } from '@/store/auth';
import { Spacing } from '@/theme';
import { useTheme } from '@/theme/ThemeProvider';
import type { ChatMessage } from '@/types/campus';

export default function ConversationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const userId = useAuthStore((state) => state.user?.id);
  const { colors } = useTheme();
  const [title, setTitle] = useState('Chat');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [body, setBody] = useState('');
  const [typing, setTyping] = useState<string | null>(null);
  const [status, setStatus] = useState('Connecting');
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const socketRef = useRef<WebSocket | null>(null);

  const load = useCallback(async () => {
    if (!id) return;
    const [conversation, history] = await Promise.all([fetchConversation(id), fetchMessages(id)]);
    setTitle(conversation.title);
    setMessages(history);
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      load().catch(() => undefined);
    }, [load]),
  );

  useEffect(() => {
    if (!id) return;
    let closed = false;
    let retry: ReturnType<typeof setTimeout> | null = null;

    async function connect() {
      const token = await readAccessToken();
      if (!token || !id || closed) return;
      const socket = new WebSocket(chatSocketUrl(token, id));
      socketRef.current = socket;
      socket.onopen = () => setStatus('Live');
      socket.onmessage = (event) => {
        const payload = JSON.parse(String(event.data)) as {
          type: string;
          message?: ChatMessage & { sender_id: string };
          user_id?: string;
          name?: string;
        };
        if (payload.type === 'typing' && payload.user_id && payload.user_id !== userId) {
          setTyping(payload.name ?? 'Someone');
          setTimeout(() => setTyping(null), 2000);
        }
        if (payload.type === 'message' && payload.message) {
          const incoming = payload.message;
          setMessages((current) => {
            if (current.some((item) => item.id === incoming.id)) return current;
            return [
              ...current,
              {
                id: incoming.id,
                body: incoming.body,
                sender_id: incoming.sender_id,
                sender_name: incoming.sender_name,
                created_at: incoming.created_at,
                mine: incoming.sender_id === userId,
              },
            ];
          });
        }
      };
      socket.onclose = () => {
        setStatus('Reconnecting');
        if (!closed) retry = setTimeout(connect, 2000);
      };
    }

    connect().catch(() => setStatus('Offline'));
    return () => {
      closed = true;
      if (retry) clearTimeout(retry);
      socketRef.current?.close();
    };
  }, [id, userId]);

  async function send() {
    if (!id || !body.trim() || sending) return;
    setSending(true);
    setError(null);
    try {
      const sent = await sendMessage(id, body.trim());
      setBody('');
      setMessages((current) => (current.some((item) => item.id === sent.id) ? current : [...current, sent]));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Message was not sent.');
    } finally {
      setSending(false);
    }
  }

  return (
    <KeyboardAvoidingView style={[styles.flex, { backgroundColor: colors.background }]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <AppHeader title={title} subtitle={status === 'Live' ? 'Live' : status} onBack={() => router.back()} />
      <ScrollView contentContainerStyle={styles.thread}>
        <AppText variant="caption" tone="muted" style={styles.notice}>
          Messages are stored on the campus server. This chat is not end-to-end encrypted.
        </AppText>
        {messages.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))}
        {typing ? (
          <AppText variant="caption" tone="secondary">
            {typing} is typing
          </AppText>
        ) : null}
        {error ? <AppText tone="danger">{error}</AppText> : null}
      </ScrollView>
      <ChatComposer
        value={body}
        sending={sending}
        onChange={(value) => {
          setBody(value);
          socketRef.current?.send(JSON.stringify({ type: 'typing' }));
        }}
        onSend={send}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  thread: { padding: Spacing.md, paddingBottom: Spacing.lg },
  notice: { textAlign: 'center', marginBottom: Spacing.md },
});
