import { apiRequest } from '@/lib/api/client';
import { toQuery } from '@/lib/api/query';

export interface NotificationItem {
  id: string;
  eventType: string;
  title: string;
  body: string;
  ticketId: string | null;
  readAt: string | null;
  createdAt: string;
}

export const notificationsApi = {
  list(unreadOnly = false) {
    return apiRequest<NotificationItem[]>(
      `/notifications${toQuery({ unread: unreadOnly ? 'true' : undefined })}`,
    );
  },

  markRead(id: string) {
    return apiRequest<{ read: boolean }>(`/notifications/${id}/read`, { method: 'PATCH' });
  },

  markAllRead() {
    return apiRequest<{ read: boolean }>('/notifications/read-all', { method: 'POST' });
  },

  getPreferences() {
    return apiRequest<unknown[]>('/notifications/preferences');
  },

  updatePreferences(payload: unknown) {
    return apiRequest<unknown>('/notifications/preferences', {
      method: 'PUT',
      body: payload,
    });
  },
};
