const PRODUCTION_BACKEND =
  'https://ticket-backend-3y3j4p-1610bb-94-130-35-208.traefik.me';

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

export const env = {
  apiBaseUrl: resolveApiBaseUrl(),
  socketUrl: resolveSocketUrl(),
  publicOrgId: import.meta.env.VITE_PUBLIC_ORG_ID ?? '',
  isDev: import.meta.env.DEV,
} as const;
