import { env } from '@/app/config/env';
import { customerTokenStorage } from '@/lib/auth/customer-storage';
import { ApiError, getValidAccessToken } from '@/lib/api/client';

export interface CommentMediaAttachment {
  id: string;
  fileName: string;
  mimeType: string;
  size: number;
}

async function fetchWithAuth(url: string, isCustomer: boolean): Promise<Response> {
  const headers = new Headers();
  if (isCustomer) {
    const token = customerTokenStorage.getAccessToken();
    if (!token) throw new ApiError('Unauthorized', 401, 'UNAUTHORIZED');
    headers.set('Authorization', `Bearer ${token}`);
  } else {
    const token = await getValidAccessToken();
    if (!token) throw new ApiError('Unauthorized', 401, 'UNAUTHORIZED');
    headers.set('Authorization', `Bearer ${token}`);
  }

  return fetch(url, { headers });
}

export function getCommentMediaPath(
  ticketId: string,
  mediaId: string,
  isCustomer: boolean,
): string {
  if (isCustomer) {
    return `/customer-portal/tickets/${ticketId}/media/${mediaId}`;
  }
  return `/tickets/${ticketId}/comment-media/${mediaId}`;
}

export async function fetchCommentMediaBlob(
  ticketId: string,
  mediaId: string,
  isCustomer: boolean,
): Promise<Blob> {
  const path = getCommentMediaPath(ticketId, mediaId, isCustomer);
  const response = await fetchWithAuth(`${env.apiBaseUrl}${path}`, isCustomer);
  if (!response.ok) {
    throw new ApiError('Failed to load media', response.status);
  }
  return response.blob();
}
