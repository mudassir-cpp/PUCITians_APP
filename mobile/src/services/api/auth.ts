import type { RegisterResponse, TokenResponse, UserPublic } from '@/types/auth';

import { apiRequest, clearTokens, readRefreshToken, saveTokens } from './client';

export async function registerAccount(fullName: string, email: string, password: string) {
  return apiRequest<RegisterResponse>('/api/v1/auth/register', {
    method: 'POST',
    body: JSON.stringify({ full_name: fullName, email, password }),
  });
}

export async function loginAccount(email: string, password: string) {
  const tokens = await apiRequest<TokenResponse>('/api/v1/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  await saveTokens(tokens);
  return tokens;
}

export async function verifyEmail(email: string, code: string) {
  return apiRequest<UserPublic>('/api/v1/auth/verify-email', {
    method: 'POST',
    body: JSON.stringify({ email, code }),
  });
}

export async function resendVerification(email: string) {
  return apiRequest<{ message: string; dev_code: string | null }>('/api/v1/auth/resend-verification', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export async function requestPasswordReset(email: string) {
  return apiRequest<{ message: string; dev_code: string | null }>('/api/v1/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export async function resetPassword(email: string, code: string, password: string) {
  return apiRequest<{ message: string }>('/api/v1/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({ email, code, password }),
  });
}

export async function fetchMe() {
  return apiRequest<UserPublic>('/api/v1/auth/me');
}

export async function logoutAccount() {
  const refresh = await readRefreshToken();
  if (refresh) {
    try {
      await apiRequest('/api/v1/auth/logout', {
        method: 'POST',
        body: JSON.stringify({ refresh_token: refresh }),
      });
    } catch {
      // Local sign-out still proceeds if the server is unreachable.
    }
  }
  await clearTokens();
}

export async function fetchHealth() {
  return apiRequest<{ status: string }>('/api/v1/health');
}
