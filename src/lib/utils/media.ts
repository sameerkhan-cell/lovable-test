import { env } from '@/app/config/env';

const PRODUCTION_BACKEND =
  'https://ticket-sytem-backend.vercel.app';

export function resolveMediaUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  if (
    path.startsWith('http://') ||
    path.startsWith('https://') ||
    path.startsWith('blob:') ||
    path.startsWith('data:')
  ) {
    return path;
  }

  if (import.meta.env.DEV) {
    return path.startsWith('/') ? path : `/${path}`;
  }

  const apiBase = env.apiBaseUrl;
  const origin = apiBase.startsWith('http')
    ? apiBase.replace(/\/api\/v1\/?$/, '')
    : PRODUCTION_BACKEND;

  return `${origin}${path.startsWith('/') ? path : `/${path}`}`;
}
