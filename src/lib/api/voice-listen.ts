import { env } from '@/app/config/env';
import { customerTokenStorage } from '@/lib/auth/customer-storage';
import { ApiError, getValidAccessToken } from '@/lib/api/client';

export async function markVoiceNoteListened(
  ticketId: string,
  eventId: string,
  isCustomer: boolean,
): Promise<void> {
  const headers = new Headers({ 'Content-Type': 'application/json' });
  if (isCustomer) {
    const token = customerTokenStorage.getAccessToken();
    if (!token) throw new ApiError('Unauthorized', 401, 'UNAUTHORIZED');
    headers.set('Authorization', `Bearer ${token}`);
  } else {
    const token = await getValidAccessToken();
    if (!token) throw new ApiError('Unauthorized', 401, 'UNAUTHORIZED');
    headers.set('Authorization', `Bearer ${token}`);
  }

  const path = isCustomer
    ? `/customer-portal/tickets/${ticketId}/comments/${eventId}/listen`
    : `/tickets/${ticketId}/timeline/${eventId}/listen`;

  const response = await fetch(`${env.apiBaseUrl}${path}`, {
    method: 'POST',
    headers,
  });

  if (!response.ok) {
    throw new ApiError('Failed to mark voice as listened', response.status);
  }
}
