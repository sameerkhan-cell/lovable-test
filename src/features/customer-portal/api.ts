import { customerApiRequest, customerApiFormRequest } from '@/lib/api/customer-client';
import type { CommentMediaAttachment } from '@/lib/api/comment-media';
import type { StoredCustomerProfile } from '@/lib/auth/customer-storage';

export interface CustomerPortalTicket {
  id: string;
  ticketNumber: string;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  source: string;
  createdAt: string;
  updatedAt: string;
  createdBy: { id: string; name: string; email?: string } | null;
  assignee: { id: string; name: string; email?: string } | null;
}

export interface CustomerPortalComment {
  id: string;
  type: 'CUSTOMER' | 'AGENT';
  content: string;
  attachments?: CommentMediaAttachment[];
  author: { id: string; name: string; email?: string };
  createdAt: string;
  readAt?: string | null;
  listenedAt?: string | null;
}

export const customerPortalApi = {
  login(payload: { identifier: string; password: string; organizationSlug?: string }) {
    return customerApiRequest<{
      accessToken: string;
      customer: StoredCustomerProfile;
    }>('/customer-auth/login', { method: 'POST', body: payload, auth: false });
  },

  me() {
    return customerApiRequest<StoredCustomerProfile & { company: string | null }>('/customer-auth/me');
  },

  listTickets() {
    return customerApiRequest<{ openCount: number; tickets: CustomerPortalTicket[] }>(
      '/customer-portal/tickets',
    );
  },

  createTicket(payload: { title: string; description: string }) {
    return customerApiRequest<CustomerPortalTicket>('/customer-portal/tickets', {
      method: 'POST',
      body: payload,
    });
  },

  getTicket(ticketId: string) {
    return customerApiRequest<{
      ticket: CustomerPortalTicket;
      comments: CustomerPortalComment[];
    }>(`/customer-portal/tickets/${ticketId}`);
  },

  addComment(ticketId: string, payload: { content: string; files?: File[] }) {
    const formData = new FormData();
    formData.append('content', payload.content);
    for (const file of payload.files ?? []) {
      formData.append('files', file);
    }
    return customerApiFormRequest<CustomerPortalComment>(
      `/customer-portal/tickets/${ticketId}/comments`,
      formData,
    );
  },

  markVoiceListened(ticketId: string, eventId: string) {
    return customerApiRequest<{ listenedAt: string }>(
      `/customer-portal/tickets/${ticketId}/comments/${eventId}/listen`,
      { method: 'POST' },
    );
  },
};
