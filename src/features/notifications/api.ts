import { apiListRequest, apiRequest } from '@/lib/api/client';
import { toQuery } from '@/lib/api/query';

export type NotificationBucket = 'recent' | 'resolved' | 'pending';

export const NOTIFICATION_PAGE_SIZE = 30;

export interface NotificationItem {
  id: string;
  eventType: string;
  title: string;
  body: string;
  ticketId: string | null;
  ticketNumber: string | null;
  ticketStatus: string | null;
  customerName: string | null;
  payload: Record<string, unknown>;
  readAt: string | null;
  createdAt: string;
}

export const notificationsApi = {
  list(unreadOnly = false) {
    return apiRequest<NotificationItem[]>(
      `/notifications${toQuery({ unread: unreadOnly ? 'true' : undefined })}`,
    );
  },

  listBucket(bucket: NotificationBucket, page = 1, limit = NOTIFICATION_PAGE_SIZE) {
    return apiListRequest<NotificationItem>(
      `/notifications${toQuery({ bucket, page, limit })}`,
    );
  },

  unreadCount() {
    return apiRequest<{ count: number }>('/notifications/unread-count');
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
