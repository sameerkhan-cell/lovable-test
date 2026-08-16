import type { ApiErrorResponse, ApiSuccessResponse } from '@/types/api';
import { env } from '@/app/config/env';
import { customerTokenStorage } from '@/lib/auth/customer-storage';
import { ApiError } from '@/lib/api/client';

type RequestOptions = Omit<RequestInit, 'body'> & {
  body?: unknown;
  auth?: boolean;
};

export async function customerApiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { body, auth = true, headers, ...rest } = options;
  const requestHeaders = new Headers(headers);

  if (body !== undefined) {
    requestHeaders.set('Content-Type', 'application/json');
  }

  if (auth) {
    const token = customerTokenStorage.getAccessToken();
    if (!token) {
      throw new ApiError('Unauthorized', 401, 'UNAUTHORIZED');
    }
    requestHeaders.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${env.apiBaseUrl}${path}`, {
    ...rest,
    headers: requestHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const json = (await response.json()) as ApiSuccessResponse<T> | ApiErrorResponse;

  if (!response.ok || !json.success) {
    if (auth && response.status === 401) {
      customerTokenStorage.clear();
    }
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

export async function customerApiFormRequest<T>(
  path: string,
  formData: FormData,
  options: Omit<RequestOptions, 'body'> = {},
): Promise<T> {
  const { auth = true, headers, ...rest } = options;
  const requestHeaders = new Headers(headers);

  if (auth) {
    const token = customerTokenStorage.getAccessToken();
    if (!token) {
      throw new ApiError('Unauthorized', 401, 'UNAUTHORIZED');
    }
    requestHeaders.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${env.apiBaseUrl}${path}`, {
    ...rest,
    method: rest.method ?? 'POST',
    headers: requestHeaders,
    body: formData,
  });

  const json = (await response.json()) as ApiSuccessResponse<T> | ApiErrorResponse;

  if (!response.ok || !json.success) {
    if (auth && response.status === 401) {
      customerTokenStorage.clear();
    }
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
