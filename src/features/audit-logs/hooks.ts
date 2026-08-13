import { useQuery } from '@tanstack/react-query';
import { auditLogsApi } from './api';
import type { ListAuditLogsParams } from './types';

export const auditLogKeys = {
  all: ['audit-logs'] as const,
  list: (params: ListAuditLogsParams) => ['audit-logs', 'list', params] as const,
};

export function useAuditLogs(params: ListAuditLogsParams) {
  return useQuery({
    queryKey: auditLogKeys.list(params),
    queryFn: () => auditLogsApi.list(params),
  });
}
