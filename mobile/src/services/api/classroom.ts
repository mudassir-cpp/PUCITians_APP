import { apiRequest } from './client';
import type {
  ClassroomAnnouncement,
  ClassroomAssignment,
  ClassroomClass,
  ClassroomDetail,
  ClassroomList,
  ClassroomMaterial,
} from '@/types/classroom';

export function fetchClasses() {
  return apiRequest<ClassroomList>('/api/v1/classroom/classes');
}

export function createClass(body: Record<string, unknown>) {
  return apiRequest<ClassroomClass>('/api/v1/classroom/classes', { method: 'POST', body: JSON.stringify(body) });
}

export function joinClass(code: string) {
  return apiRequest<ClassroomClass>('/api/v1/classroom/join', { method: 'POST', body: JSON.stringify({ code }) });
}

export function fetchClass(id: string) {
  return apiRequest<ClassroomDetail>(`/api/v1/classroom/classes/${id}`);
}

export function postAnnouncement(id: string, body: string) {
  return apiRequest<ClassroomAnnouncement>(`/api/v1/classroom/classes/${id}/announcements`, {
    method: 'POST',
    body: JSON.stringify({ body }),
  });
}

export function postAssignment(id: string, body: Record<string, unknown>) {
  return apiRequest<ClassroomAssignment>(`/api/v1/classroom/classes/${id}/assignments`, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function postMaterial(id: string, body: Record<string, unknown>) {
  return apiRequest<ClassroomMaterial>(`/api/v1/classroom/classes/${id}/materials`, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function submitAssignment(id: string, body: string) {
  return apiRequest<{ submitted: boolean }>(`/api/v1/classroom/assignments/${id}/submissions`, {
    method: 'POST',
    body: JSON.stringify({ body }),
  });
}
