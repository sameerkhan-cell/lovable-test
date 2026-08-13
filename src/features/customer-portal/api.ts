import { customerApiRequest } from '@/lib/api/customer-client';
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
}

export interface CustomerPortalComment {
  id: string;
  type: 'CUSTOMER' | 'AGENT';
  content: string;
  author: { id: string; name: string; email?: string };
  createdAt: string;
}

export const customerPortalApi = {
  login(payload: { identifier: string; password: string; organizationSlug: string }) {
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

  getTicket(ticketId: string) {
    return customerApiRequest<{ ticket: CustomerPortalTicket; comments: CustomerPortalComment[] }>(
      `/customer-portal/tickets/${ticketId}`,
    );
  },

  addComment(ticketId: string, content: string) {
    return customerApiRequest<CustomerPortalComment>(`/customer-portal/tickets/${ticketId}/comments`, {
      method: 'POST',
      body: { content },
    });
  },
};
