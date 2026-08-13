import { useQuery } from '@tanstack/react-query';
import { whatsappLogsApi } from './logs-api';
import type { ListWhatsAppMessageLogsParams } from './types';

export const whatsappLogKeys = {
  all: ['whatsapp-logs'] as const,
  list: (params: ListWhatsAppMessageLogsParams) => ['whatsapp-logs', 'list', params] as const,
};

export function useWhatsAppMessageLogs(params: ListWhatsAppMessageLogsParams) {
  return useQuery({
    queryKey: whatsappLogKeys.list(params),
    queryFn: () => whatsappLogsApi.listMessageLogs(params),
  });
}
