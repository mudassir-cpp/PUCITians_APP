import { apiBaseUrl } from '@/services/api/client';

export type ChatSocketEvent =
  | { type: 'message'; conversation_id: string; message: { id: string; body: string; sender_id: string; sender_name: string; created_at: string } }
  | { type: 'typing'; user_id: string; name: string };

export function chatSocketUrl(token: string, conversationId: string): string {
  const base = apiBaseUrl().replace(/^http/, 'ws');
  const params = new URLSearchParams({ token, conversation_id: conversationId });
  return `${base}/ws/v1/chat?${params.toString()}`;
}
