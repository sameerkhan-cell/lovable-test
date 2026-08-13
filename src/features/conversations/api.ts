import { apiRequest } from '@/lib/api/client';
import type { Message, SendMessageInput } from './types';

export interface ConversationInboxItem {
  id: string;
  channel: string;
  status: string;
  ticketId: string;
  ticketNumber: string;
  ticketTitle: string;
  customer: {
    id: string;
    displayName: string;
    phone: string | null;
    email: string | null;
  };
  lastMessageAt: string;
  lastMessagePreview: string;
  assignee: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    email: string;
  } | null;
}

export const conversationsApi = {
  list(params?: { assignedToMe?: boolean; search?: string; channel?: string }) {
    const query = new URLSearchParams();
    if (params?.assignedToMe) query.set('assignedToMe', 'true');
    if (params?.search) query.set('search', params.search);
    if (params?.channel) query.set('channel', params.channel);
    const qs = query.toString();
    return apiRequest<ConversationInboxItem[]>(`/conversations${qs ? `?${qs}` : ''}`);
  },

  getMessages(conversationId: string) {
    return apiRequest<Message[]>(`/conversations/${conversationId}/messages`);
  },

  sendMessage(conversationId: string, input: SendMessageInput) {
    return apiRequest<unknown>(`/conversations/${conversationId}/messages`, {
      method: 'POST',
      body: input,
    });
  },

  /** @deprecated use sendMessage */
  sendWhatsAppMessage(input: SendMessageInput) {
    return this.sendMessage(input.conversationId, input);
  },
};
