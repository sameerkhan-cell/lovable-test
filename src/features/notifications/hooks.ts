import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  notificationsApi,
  NOTIFICATION_PAGE_SIZE,
  type NotificationBucket,
} from './api';

export const notificationKeys = {
  all: ['notifications'] as const,
  bucket: (bucket: NotificationBucket, page: number) =>
    ['notifications', bucket, page] as const,
  unreadCount: ['notifications', 'unread-count'] as const,
};

export function useNotifications(unreadOnly = false) {
  return useQuery({
    queryKey: [...notificationKeys.all, unreadOnly],
    queryFn: () => notificationsApi.list(unreadOnly),
    refetchInterval: 30000,
  });
}

export function useNotificationBucket(bucket: NotificationBucket, page: number, enabled = true) {
  return useQuery({
    queryKey: notificationKeys.bucket(bucket, page),
    queryFn: () => notificationsApi.listBucket(bucket, page, NOTIFICATION_PAGE_SIZE),
    enabled,
    refetchInterval: 30000,
  });
}

export function useUnreadNotificationCount() {
  return useQuery({
    queryKey: notificationKeys.unreadCount,
    queryFn: () => notificationsApi.unreadCount(),
    refetchInterval: 30000,
    select: (data) => data.count,
  });
}

export function useMarkNotificationRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: notificationsApi.markRead,
    onSuccess: () => qc.invalidateQueries({ queryKey: notificationKeys.all }),
  });
}

export function useMarkAllNotificationsRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: notificationsApi.markAllRead,
    onSuccess: () => qc.invalidateQueries({ queryKey: notificationKeys.all }),
  });
}
