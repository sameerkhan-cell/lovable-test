import { apiListRequest } from '@/lib/api/client';
import { toQuery } from '@/lib/api/query';
import type { AuditLog, ListAuditLogsParams } from './types';

export const AUDIT_LOGS_PAGE_SIZE = 30;

export const auditLogsApi = {
  list(params?: ListAuditLogsParams) {
    return apiListRequest<AuditLog>(
      `/audit-logs${toQuery((params ?? {}) as Record<string, string | number | boolean | undefined>)}`,
    );
  },
};
