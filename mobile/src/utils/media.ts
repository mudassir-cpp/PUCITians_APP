import { apiBaseUrl } from '@/services/api/client';

export function resolveMediaUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    const localHost = parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
    if (localHost && parsed.port === '8080' && parsed.pathname.startsWith('/media/')) {
      return `${new URL(apiBaseUrl()).origin}${parsed.pathname}`;
    }
  } catch {
    return url;
  }
  return url;
}
