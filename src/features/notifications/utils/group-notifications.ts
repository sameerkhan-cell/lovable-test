import type { NotificationItem } from '@/features/notifications/api';

const RESOLVED_STATUSES = new Set(['RESOLVED', 'CLOSED']);
const PENDING_STATUSES = new Set(['WAITING_FOR_CUSTOMER', 'WAITING_INTERNAL', 'REOPENED']);

export type NotificationBucket = 'recent' | 'resolved' | 'pending';

export function categorizeNotification(n: NotificationItem): NotificationBucket {
  if (!n.readAt) return 'recent';

  const status = n.ticketStatus ?? (typeof n.payload?.to === 'string' ? n.payload.to : null);

  if (n.eventType === 'TICKET_RESOLVED' || (status && RESOLVED_STATUSES.has(status))) {
    return 'resolved';
  }

  if (status && PENDING_STATUSES.has(status)) {
    return 'pending';
  }

  if (n.eventType === 'TICKET_REOPENED') {
    return 'pending';
  }

  return 'resolved';
}

export function groupNotifications(notifications: NotificationItem[]) {
  const recent: NotificationItem[] = [];
  const resolved: NotificationItem[] = [];
  const pending: NotificationItem[] = [];

  for (const n of notifications) {
    const bucket = categorizeNotification(n);
    if (bucket === 'recent') recent.push(n);
    else if (bucket === 'pending') pending.push(n);
    else resolved.push(n);
  }

  return { recent, resolved, pending };
}
