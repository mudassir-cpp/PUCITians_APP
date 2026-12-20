import { apiRequest } from './client';
import type {
  ChatMessage,
  CommentItem,
  Community,
  Conversation,
  EventItem,
  Page,
  Post,
  Profile,
} from '@/types/campus';

export function fetchFeed(filter: string, cursor?: string | null) {
  const params = new URLSearchParams({ filter });
  if (cursor) params.set('cursor', cursor);
  return apiRequest<Page<Post>>(`/api/v1/feed?${params.toString()}`);
}

export function deletePost(id: string) {
  return apiRequest<{ deleted: boolean }>(`/api/v1/posts/${id}`, { method: 'DELETE' });
}

export function hidePost(id: string) {
  return apiRequest(`/api/v1/posts/${id}/hide`, { method: 'POST' });
}

export function createPost(body: Record<string, unknown>) {
  return apiRequest<Post>('/api/v1/posts', { method: 'POST', body: JSON.stringify(body) });
}

export function fetchPost(id: string) {
  return apiRequest<Post>(`/api/v1/posts/${id}`);
}

export function likePost(id: string, liked: boolean) {
  return apiRequest<Post>(`/api/v1/posts/${id}/reactions`, { method: liked ? 'POST' : 'DELETE' });
}

export function savePost(id: string, saved: boolean) {
  return apiRequest<{ saved: boolean }>(`/api/v1/posts/${id}/save`, { method: saved ? 'POST' : 'DELETE' });
}

export function fetchComments(id: string) {
  return apiRequest<Page<CommentItem>>(`/api/v1/posts/${id}/comments`);
}

export function addComment(id: string, body: string, parentId?: string) {
  return apiRequest<CommentItem>(`/api/v1/posts/${id}/comments`, {
    method: 'POST',
    body: JSON.stringify({ body, parent_id: parentId ?? null }),
  });
}

export function likeComment(id: string) {
  return apiRequest<{ liked: boolean }>(`/api/v1/comments/${id}/reactions`, { method: 'POST' });
}

export function deleteComment(id: string) {
  return apiRequest(`/api/v1/comments/${id}`, { method: 'DELETE' });
}

export function votePoll(postId: string, optionIds: string[]) {
  return apiRequest(`/api/v1/posts/${postId}/poll-votes`, {
    method: 'POST',
    body: JSON.stringify({ option_ids: optionIds }),
  });
}

export function fetchCommunities(section?: string, q?: string) {
  const params = new URLSearchParams();
  if (section) params.set('section', section);
  if (q) params.set('q', q);
  const suffix = params.toString() ? `?${params.toString()}` : '';
  return apiRequest<Page<Community>>(`/api/v1/communities${suffix}`);
}

export function createCommunity(body: Record<string, unknown>) {
  return apiRequest<Community>('/api/v1/communities', { method: 'POST', body: JSON.stringify(body) });
}

export function fetchCommunity(id: string) {
  return apiRequest<Community>(`/api/v1/communities/${id}`);
}

export function joinCommunity(id: string) {
  return apiRequest(`/api/v1/communities/${id}/join`, { method: 'POST' });
}

export function leaveCommunity(id: string) {
  return apiRequest(`/api/v1/communities/${id}/leave`, { method: 'DELETE' });
}

export function fetchCommunityPosts(id: string) {
  return apiRequest<Page<Post>>(`/api/v1/communities/${id}/posts`);
}

export function fetchCommunityMembers(id: string) {
  return apiRequest<Array<{ id: string; full_name: string; role: string; department: string | null }>>(
    `/api/v1/communities/${id}/members`,
  );
}

export function fetchEvents(mine = false) {
  return apiRequest<Page<EventItem>>(`/api/v1/events${mine ? '?mine=true' : ''}`);
}

export function fetchEvent(id: string) {
  return apiRequest<EventItem>(`/api/v1/events/${id}`);
}

export function createEvent(body: Record<string, unknown>) {
  return apiRequest<EventItem>('/api/v1/events', { method: 'POST', body: JSON.stringify(body) });
}

export function rsvpEvent(id: string, status: string) {
  return apiRequest<EventItem>(`/api/v1/events/${id}/rsvp`, { method: 'POST', body: JSON.stringify({ status }) });
}

export function fetchConversations() {
  return apiRequest<Conversation[]>('/api/v1/conversations');
}

export function openConversation(userId: string) {
  return apiRequest<Conversation>('/api/v1/conversations', { method: 'POST', body: JSON.stringify({ user_id: userId }) });
}

export function createGroup(title: string, memberIds: string[]) {
  return apiRequest<Conversation>('/api/v1/conversations', {
    method: 'POST',
    body: JSON.stringify({ title, member_ids: memberIds }),
  });
}

export function fetchMessages(id: string) {
  return apiRequest<ChatMessage[]>(`/api/v1/conversations/${id}/messages`);
}

export function sendMessage(id: string, body: string) {
  return apiRequest<ChatMessage>(`/api/v1/conversations/${id}/messages`, {
    method: 'POST',
    body: JSON.stringify({ body }),
  });
}

export function fetchProfile(id?: string) {
  return apiRequest<Profile>(id ? `/api/v1/profiles/${id}` : '/api/v1/profiles/me');
}

export function updateProfile(body: Record<string, unknown>) {
  return apiRequest<Profile>('/api/v1/profiles/me', { method: 'PATCH', body: JSON.stringify(body) });
}

export function submitVerification(body: Record<string, unknown>) {
  return apiRequest('/api/v1/verification', { method: 'POST', body: JSON.stringify(body) });
}

export function fetchPrivacy() {
  return apiRequest<Record<string, string | boolean>>('/api/v1/privacy');
}

export function updatePrivacy(body: Record<string, unknown>) {
  return apiRequest('/api/v1/privacy', { method: 'PATCH', body: JSON.stringify(body) });
}

export function followUser(id: string, follow: boolean) {
  return apiRequest(`/api/v1/users/${id}/follow`, { method: follow ? 'POST' : 'DELETE' });
}

export function blockUser(id: string, block: boolean) {
  return apiRequest(`/api/v1/users/${id}/block`, { method: block ? 'POST' : 'DELETE' });
}

export function fetchConversation(id: string) {
  return apiRequest<Conversation>(`/api/v1/conversations/${id}`);
}

export function searchCampus(q: string) {
  return apiRequest<{
    students: Array<{ id: string; full_name: string; department: string | null }>;
    communities: Community[];
    posts: Post[];
    events: EventItem[];
    opportunities: Array<{ id: string; title: string; organization: string }>;
  }>(`/api/v1/search?q=${encodeURIComponent(q)}`);
}

export function fetchNotifications() {
  return apiRequest<{
    unread_count: number;
    items: Array<{
      id: string;
      title: string;
      body: string;
      read: boolean;
      resource_type: string | null;
      resource_id: string | null;
      created_at: string;
    }>;
  }>('/api/v1/notifications');
}

export function markNotificationsRead() {
  return apiRequest('/api/v1/notifications/read-all', { method: 'POST' });
}

export function fetchSaved() {
  return apiRequest<{ posts: Post[]; items: Array<{ item_type: string; item_id: string }> }>('/api/v1/saved');
}

export function fetchLostFound() {
  return apiRequest<Array<Record<string, string>>>( '/api/v1/lost-found');
}

export function createLostFound(body: Record<string, unknown>) {
  return apiRequest('/api/v1/lost-found', { method: 'POST', body: JSON.stringify(body) });
}

export function fetchMarketplace() {
  return apiRequest<Array<Record<string, string | number>>>('/api/v1/marketplace');
}

export function createListing(body: Record<string, unknown>) {
  return apiRequest('/api/v1/marketplace', { method: 'POST', body: JSON.stringify(body) });
}

export function fetchOpportunities() {
  return apiRequest<Array<{ id: string; title: string; organization: string; category: string; apply_url: string; description: string }>>(
    '/api/v1/opportunities',
  );
}

export function reportContent(targetType: string, targetId: string, reason: string) {
  return apiRequest('/api/v1/reports', {
    method: 'POST',
    body: JSON.stringify({ target_type: targetType, target_id: targetId, reason }),
  });
}
