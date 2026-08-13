import { apiRequest } from '@/lib/api/client';

export const webchatApi = {
  listWidgets() {
    return apiRequest<unknown[]>('/webchat/widgets');
  },

  createWidget(payload: { name: string; defaultTeamId?: string }) {
    return apiRequest<unknown>('/webchat/widgets', { method: 'POST', body: payload });
  },

  sendAgentMessage(payload: { conversationId: string; text: string }) {
    return apiRequest<unknown>('/webchat/messages/send', { method: 'POST', body: payload });
  },

  getConversationMessages(conversationId: string) {
    return apiRequest<unknown[]>(`/webchat/conversations/${conversationId}/messages`);
  },

  startSession(payload: { widgetKey: string; displayName?: string; email?: string }) {
    return apiRequest<{ sessionToken: string }>('/webchat/session/start', {
      method: 'POST',
      body: payload,
      auth: false,
    });
  },

  sendCustomerMessage(payload: { text: string }, sessionToken: string) {
    return apiRequest<unknown>('/webchat/messages', {
      method: 'POST',
      body: payload,
      auth: false,
      headers: { Authorization: `Bearer ${sessionToken}` },
    });
  },

  getCustomerMessages(sessionToken: string) {
    return apiRequest<unknown[]>('/webchat/messages', {
      auth: false,
      headers: { Authorization: `Bearer ${sessionToken}` },
    });
  },
};
