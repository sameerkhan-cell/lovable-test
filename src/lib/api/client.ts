import type { ApiErrorResponse, ApiSuccessResponse } from '@/types/api';
import { env } from '@/app/config/env';
import { tokenStorage } from '@/lib/auth/storage';

export class ApiError extends Error {
  code?: string;
  status: number;
  requestId?: string;

  constructor(message: string, status: number, code?: string, requestId?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.requestId = requestId;
  }
}

type RequestOptions = Omit<RequestInit, 'body'> & {
  body?: unknown;
  auth?: boolean;
};

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = tokenStorage.getRefreshToken();
  if (!refreshToken) return null;

  const response = await fetch(`${env.apiBaseUrl}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  });

  if (!response.ok) {
    tokenStorage.clear();
    return null;
  }

  const json = (await response.json()) as ApiSuccessResponse<{
    accessToken: string;
    refreshToken: string;
  }>;

  tokenStorage.setTokens(json.data.accessToken, json.data.refreshToken);
  return json.data.accessToken;
}

export async function getValidAccessToken(): Promise<string | null> {
  const token = tokenStorage.getAccessToken();
  if (token) return token;

  if (!refreshPromise) {
    refreshPromise = refreshAccessToken().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { body, auth = true, headers, ...rest } = options;
  const requestHeaders = new Headers(headers);

  if (body !== undefined) {
    requestHeaders.set('Content-Type', 'application/json');
  }

  if (auth) {
    const token = await getValidAccessToken();
    if (!token) {
      throw new ApiError('Unauthorized', 401, 'UNAUTHORIZED');
    }
    requestHeaders.set('Authorization', `Bearer ${token}`);
  }

  let response = await fetch(`${env.apiBaseUrl}${path}`, {
    ...rest,
    headers: requestHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (response.status === 401 && auth) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      requestHeaders.set('Authorization', `Bearer ${newToken}`);
      response = await fetch(`${env.apiBaseUrl}${path}`, {
        ...rest,
        headers: requestHeaders,
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
    }
  }

  const json = (await response.json()) as ApiSuccessResponse<T> | ApiErrorResponse;

  if (!response.ok || !json.success) {
    const errorBody = json as ApiErrorResponse;
    throw new ApiError(
      errorBody.error?.message ?? 'Request failed',
      response.status,
      errorBody.error?.code,
      errorBody.error?.requestId,
    );
  }

  return json.data;
}

export async function apiListRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<{ data: T[]; meta: import('@/types/api').PaginationMeta }> {
  const { body, auth = true, headers, ...rest } = options;
  const requestHeaders = new Headers(headers);

  if (body !== undefined) {
    requestHeaders.set('Content-Type', 'application/json');
  }

  if (auth) {
    const token = await getValidAccessToken();
    if (!token) {
      throw new ApiError('Unauthorized', 401, 'UNAUTHORIZED');
    }
    requestHeaders.set('Authorization', `Bearer ${token}`);
  }

  let response = await fetch(`${env.apiBaseUrl}${path}`, {
    ...rest,
    headers: requestHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (response.status === 401 && auth) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      requestHeaders.set('Authorization', `Bearer ${newToken}`);
      response = await fetch(`${env.apiBaseUrl}${path}`, {
        ...rest,
        headers: requestHeaders,
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
    }
  }

  const json = (await response.json()) as
    | import('@/types/api').ApiListResponse<T>
    | ApiErrorResponse;

  if (!response.ok || !json.success) {
    const errorBody = json as ApiErrorResponse;
    throw new ApiError(
      errorBody.error?.message ?? 'Request failed',
      response.status,
      errorBody.error?.code,
      errorBody.error?.requestId,
    );
  }

  return { data: json.data, meta: json.meta };
}

export async function apiFormRequest<T>(
  path: string,
  formData: FormData,
  options: { method?: string; auth?: boolean } = {},
): Promise<T> {
  const { method = 'POST', auth = true } = options;
  const requestHeaders = new Headers();

  if (auth) {
    const token = await getValidAccessToken();
    if (!token) {
      throw new ApiError('Unauthorized', 401, 'UNAUTHORIZED');
    }
    requestHeaders.set('Authorization', `Bearer ${token}`);
  }

  let response = await fetch(`${env.apiBaseUrl}${path}`, {
    method,
    headers: requestHeaders,
    body: formData,
  });

  if (response.status === 401 && auth) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      requestHeaders.set('Authorization', `Bearer ${newToken}`);
      response = await fetch(`${env.apiBaseUrl}${path}`, {
        method,
        headers: requestHeaders,
        body: formData,
      });
    }
  }

  const json = (await response.json()) as ApiSuccessResponse<T> | ApiErrorResponse;

  if (!response.ok || !json.success) {
    const errorBody = json as ApiErrorResponse;
    throw new ApiError(
      errorBody.error?.message ?? 'Request failed',
      response.status,
      errorBody.error?.code,
      errorBody.error?.requestId,
    );
  }

  return json.data;
}
