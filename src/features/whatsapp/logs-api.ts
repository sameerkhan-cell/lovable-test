import { apiListRequest } from '@/lib/api/client';
import { toQuery } from '@/lib/api/query';
import type { WhatsAppMessageLog, ListWhatsAppMessageLogsParams } from './types';

export const whatsappLogsApi = {
  listMessageLogs(params?: ListWhatsAppMessageLogsParams) {
    return apiListRequest<WhatsAppMessageLog>(
      `/whatsapp/message-logs${toQuery((params ?? {}) as Record<string, string | number | boolean | undefined>)}`,
    );
  },
};
