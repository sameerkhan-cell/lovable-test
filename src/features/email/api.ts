import { apiRequest } from '@/lib/api/client';

export const emailApi = {
  listAccounts() {
    return apiRequest<unknown[]>('/email/accounts');
  },

  createAccount(payload: Record<string, unknown>) {
    return apiRequest<unknown>('/email/accounts', { method: 'POST', body: payload });
  },

  sendMessage(payload: { conversationId: string; subject: string; text: string }) {
    return apiRequest<unknown>('/email/messages/send', { method: 'POST', body: payload });
  },

  getMessages(conversationId: string) {
    return apiRequest<unknown[]>(`/email/conversations/${conversationId}/messages`);
  },
};
