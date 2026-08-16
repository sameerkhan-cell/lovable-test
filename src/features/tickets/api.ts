import { apiListRequest, apiRequest, apiFormRequest } from '@/lib/api/client';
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
    workspaceId: string;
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

  markVoiceListened(ticketId: string, eventId: string) {
    return apiRequest<{ listenedAt: string }>(
      `/tickets/${ticketId}/timeline/${eventId}/listen`,
      { method: 'POST' },
    );
  },

  addComment(id: string, payload: { content: string; files?: File[] }) {
    const formData = new FormData();
    formData.append('content', payload.content);
    for (const file of payload.files ?? []) {
      formData.append('files', file);
    }
    return apiFormRequest<TicketComment>(`/tickets/${id}/comments`, formData);
  },

  addInternalNote(id: string, payload: { content: string; files?: File[] }) {
    const formData = new FormData();
    formData.append('content', payload.content);
    for (const file of payload.files ?? []) {
      formData.append('files', file);
    }
    return apiFormRequest<TicketComment>(`/tickets/${id}/internal-notes`, formData);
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
