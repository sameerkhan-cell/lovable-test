import { apiListRequest, apiRequest } from '@/lib/api/client';
import { toQuery } from '@/lib/api/query';

import type {
  ListTicketsParams,
  Ticket,
  TicketComment,
  TicketDetail,
  TicketTimelineItem,
} from './types';

export const ticketsApi = {
  list(params: ListTicketsParams = {}) {
    return apiListRequest<Ticket>(`/tickets${toQuery(params as Record<string, string | number | undefined>)}`);
  },

  create(payload: {
    customerId: string;
    title: string;
    description?: string;
    priority?: string;
    source?: string;
    assignedUserId?: string;
    assignedTeamId?: string;
  }) {
    return apiRequest<TicketDetail>('/tickets', { method: 'POST', body: payload });
  },

  getById(id: string) {
    return apiRequest<TicketDetail>(`/tickets/${id}`);
  },

  getTimeline(id: string) {
    return apiRequest<TicketTimelineItem[]>(`/tickets/${id}/timeline`);
  },

  addComment(id: string, content: string) {
    return apiRequest<TicketComment>(`/tickets/${id}/comments`, {
      method: 'POST',
      body: { content },
    });
  },

  addInternalNote(id: string, content: string) {
    return apiRequest<TicketComment>(`/tickets/${id}/internal-notes`, {
      method: 'POST',
      body: { content },
    });
  },

  assign(id: string, payload: { userId?: string; teamId?: string }) {
    return apiRequest<TicketDetail>(`/tickets/${id}/assign`, {
      method: 'POST',
      body: payload,
    });
  },

  resolve(id: string) {
    return apiRequest<TicketDetail>(`/tickets/${id}/resolve`, { method: 'POST' });
  },

  reopen(id: string) {
    return apiRequest<TicketDetail>(`/tickets/${id}/reopen`, { method: 'POST' });
  },

  update(id: string, payload: { status?: string; priority?: string; title?: string }) {
    return apiRequest<TicketDetail>(`/tickets/${id}`, {
      method: 'PATCH',
      body: payload,
    });
  },

  remove(id: string) {
    return apiRequest<{ deleted: boolean }>(`/tickets/${id}`, { method: 'DELETE' });
  },

  listAttachments(id: string) {
    return apiRequest<Array<{ id: string; fileName: string; mimeType: string; size: number }>>(
      `/tickets/${id}/attachments`,
    );
  },

  addParticipant(ticketId: string, userId: string) {
    return apiRequest<unknown>(`/tickets/${ticketId}/participants`, {
      method: 'POST',
      body: { userId },
    });
  },

  removeParticipant(ticketId: string, userId: string) {
    return apiRequest<{ removed: boolean }>(`/tickets/${ticketId}/participants/${userId}`, {
      method: 'DELETE',
    });
  },
};
