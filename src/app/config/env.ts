const PRODUCTION_BACKEND = 'https://ticket-sytem-backend.vercel.app';

function resolveApiBaseUrl(): string {
  const fromEnv = import.meta.env.VITE_API_BASE_URL;
  if (fromEnv) return fromEnv;

  // Dev: Vite proxy → local backend
  if (import.meta.env.DEV) return '/api/v1';

  // Production fallback
  return `${PRODUCTION_BACKEND}/api/v1`;
}

function resolveSocketUrl(): string {
  const fromEnv = import.meta.env.VITE_SOCKET_URL;
  if (fromEnv) return fromEnv;

  if (import.meta.env.DEV) return 'http://localhost:3000';

  return PRODUCTION_BACKEND;
}

/** Vercel/Netlify serverless hosts cannot run Socket.io — use polling instead. */
function isServerlessSocketHost(url: string): boolean {
  try {
    const host = new URL(url).hostname;
    return host.endsWith('.vercel.app') || host.endsWith('.netlify.app');
  } catch {
    return false;
  }
}

function resolveSocketEnabled(socketUrl: string): boolean {
  const flag = import.meta.env.VITE_SOCKET_ENABLED;
  if (flag === 'false' || flag === '0') return false;
  if (flag === 'true' || flag === '1') return true;
  return !isServerlessSocketHost(socketUrl);
}

const socketUrl = resolveSocketUrl();

export const env = {
  apiBaseUrl: resolveApiBaseUrl(),
  socketUrl,
  socketEnabled: resolveSocketEnabled(socketUrl),
  /** Poll interval when live socket is unavailable (ms). */
  pollingIntervalMs: 8000,
  publicOrgId: import.meta.env.VITE_PUBLIC_ORG_ID ?? '',
  isDev: import.meta.env.DEV,
} as const;
