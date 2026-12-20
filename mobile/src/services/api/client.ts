import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

import type { ApiErrorBody, TokenResponse } from '@/types/auth';

const ACCESS_KEY = 'pucit.access';
const REFRESH_KEY = 'pucit.refresh';
const memory = new Map<string, string>();

export class ApiError extends Error {
  code: string;
  status: number;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function apiBaseUrl(): string {
  return process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8000';
}

async function readSecret(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    return memory.get(key) ?? null;
  }
  return SecureStore.getItemAsync(key);
}

async function writeSecret(key: string, value: string | null): Promise<void> {
  if (Platform.OS === 'web') {
    if (value) memory.set(key, value);
    else memory.delete(key);
    return;
  }
  if (value) await SecureStore.setItemAsync(key, value);
  else await SecureStore.deleteItemAsync(key);
}

export async function saveTokens(tokens: TokenResponse): Promise<void> {
  await writeSecret(ACCESS_KEY, tokens.access_token);
  await writeSecret(REFRESH_KEY, tokens.refresh_token);
}

export async function clearTokens(): Promise<void> {
  await writeSecret(ACCESS_KEY, null);
  await writeSecret(REFRESH_KEY, null);
}

export async function readRefreshToken(): Promise<string | null> {
  return readSecret(REFRESH_KEY);
}

export async function readAccessToken(): Promise<string | null> {
  return readSecret(ACCESS_KEY);
}

async function parseError(response: Response): Promise<ApiError> {
  try {
    const body = (await response.json()) as ApiErrorBody;
    return new ApiError(response.status, body.error?.code ?? 'http_error', body.error?.message ?? 'Request failed.');
  } catch {
    return new ApiError(response.status, 'http_error', 'Request failed.');
  }
}

async function refreshTokens(): Promise<string | null> {
  const refresh = await readRefreshToken();
  if (!refresh) return null;
  const response = await fetch(`${apiBaseUrl()}/api/v1/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh_token: refresh }),
  });
  if (!response.ok) {
    await clearTokens();
    return null;
  }
  const tokens = (await response.json()) as TokenResponse;
  await saveTokens(tokens);
  return tokens.access_token;
}

export async function apiRequest<T>(path: string, init: RequestInit = {}, retry = true): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  const headers = new Headers(init.headers);
  headers.set('Accept', 'application/json');
  const isForm = typeof FormData !== 'undefined' && init.body instanceof FormData;
  if (init.body && !isForm && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const access = await readAccessToken();
  if (access) headers.set('Authorization', `Bearer ${access}`);

  try {
    const response = await fetch(`${apiBaseUrl()}${path}`, {
      ...init,
      headers,
      signal: controller.signal,
    });
    if (response.status === 401 && retry && (await readRefreshToken())) {
      const next = await refreshTokens();
      if (next) return apiRequest<T>(path, init, false);
    }
    if (!response.ok) throw await parseError(response);
    if (response.status === 204) return undefined as T;
    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(0, 'network_error', 'Cannot reach PUCIT Classroom right now.');
  } finally {
    clearTimeout(timeout);
  }
}
