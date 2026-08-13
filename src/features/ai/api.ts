import { apiRequest } from '@/lib/api/client';

export const aiApi = {
  analyze(ticketId: string) {
    return apiRequest<unknown>(`/ai/tickets/${ticketId}/analyze`, { method: 'POST' });
  },

  suggestReply(ticketId: string) {
    return apiRequest<unknown>(`/ai/tickets/${ticketId}/suggest-reply`, { method: 'POST' });
  },

  getInsights(ticketId: string) {
    return apiRequest<unknown>(`/ai/tickets/${ticketId}/insights`);
  },
};
